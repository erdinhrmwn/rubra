// The graphics card through WebGL 2, for browsers without WebGPU. It takes the same orders as webgpu.js, in the
// same words, so that the game does not know the difference. Only shaders come in another language.
//
// Two things are other way round in WebGL: it has the lowest row of a picture first, and depths from -1 to 1. The
// shaders put both right, so that here the first row is the highest one, also of what is cut and read back.

import { keep, letGo, things } from "./things.js";

/** How wide the picture of a list is, as `rubra.shader.LIST_WIDE` says. A dot of it has 16 bytes. */
const LIST_WIDE = 2048;
const BYTES_OF_ROW = LIST_WIDE * 16;
/** What the numbers of WebGPU for the use of a buffer say. */
const FOR_TRIANGLES = 16;
const FOR_CORNERS = 32;
const FOR_NUMBERS = 64;

let gl;
let memory;
let bytes;
let text;
/** What the pages of this browser can do besides. */
const extras = {};
/** How each format is kept: inside, and how its dots come in. */
let formats;
const programs = new Map();
const frames = new Map();

let screen;
let isScreenDrawn = false;
let showing;
/** A sampler for what is only read dot by dot, and one for everything that has none of its own. */
let nearest;

let pass;
let pipeline;
let group;
let corners = [];
let triangles;
let isHanded = false;
let isChecked = false;
/** What was ordered since the last picture. WebGPU does all of it once it is sent, after every number has come,
    and WebGL would do it at once. So it waits here. */
let orders = [];
const later = (what) => (...given) => orders.push([what, given]);

const COMPARES = { always: "ALWAYS", less: "LESS", greater: "GREATER", equal: "EQUAL", "less-equal": "LEQUAL" };
const FACTORS = {
    zero: "ZERO",
    one: "ONE",
    src: "SRC_COLOR",
    "one-minus-src": "ONE_MINUS_SRC_COLOR",
    "src-alpha": "SRC_ALPHA",
    "one-minus-src-alpha": "ONE_MINUS_SRC_ALPHA",
    dst: "DST_COLOR",
    "one-minus-dst": "ONE_MINUS_DST_COLOR",
    "dst-alpha": "DST_ALPHA",
};
const WAYS = { repeat: "REPEAT", "mirror-repeat": "MIRRORED_REPEAT", "clamp-to-edge": "CLAMP_TO_EDGE" };

function listFormats() {
    const usual = (inside) => ({ inside, outside: gl.RGBA, kind: gl.UNSIGNED_BYTE });
    const { s3tc, s3tcForEyes, bptc, astc } = extras;
    return {
        screen: usual(gl.SRGB8_ALPHA8),
        "rgba8unorm-srgb": usual(gl.SRGB8_ALPHA8),
        rgba8unorm: usual(gl.RGBA8),
        rgba16float: { inside: gl.RGBA16F },
        r8unorm: { inside: gl.R8 },
        depth32float: { inside: gl.DEPTH_COMPONENT32F, isDepth: true },
        "bc3-rgba-unorm": { inside: s3tc?.COMPRESSED_RGBA_S3TC_DXT5_EXT, isPacked: true },
        "bc3-rgba-unorm-srgb": { inside: s3tcForEyes?.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT, isPacked: true },
        "bc7-rgba-unorm": { inside: bptc?.COMPRESSED_RGBA_BPTC_UNORM_EXT, isPacked: true },
        "bc7-rgba-unorm-srgb": { inside: bptc?.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT, isPacked: true },
        "astc-4x4-unorm": { inside: astc?.COMPRESSED_RGBA_ASTC_4x4_KHR, isPacked: true },
        "astc-4x4-unorm-srgb": { inside: astc?.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR, isPacked: true },
    };
}

const makers = {
    layout: () => ({}),

    sampler(how) {
        const sampler = gl.createSampler();
        const set = (name, value) => gl.samplerParameteri(sampler, gl[name], value);
        const isBlocky = how.magFilter === "nearest";
        set("TEXTURE_WRAP_S", gl[WAYS[how.addressModeU ?? "clamp-to-edge"]]);
        set("TEXTURE_WRAP_T", gl[WAYS[how.addressModeV ?? "clamp-to-edge"]]);
        set("TEXTURE_MAG_FILTER", isBlocky ? gl.NEAREST : gl.LINEAR);
        set("TEXTURE_MIN_FILTER", how.mipmapFilter ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
        if (how.compare) {
            set("TEXTURE_COMPARE_MODE", gl.COMPARE_REF_TO_TEXTURE);
            set("TEXTURE_COMPARE_FUNC", gl[COMPARES[how.compare]]);
        }
        const { slanted } = extras;
        if (slanted && how.maxAnisotropy > 1) {
            gl.samplerParameterf(sampler, slanted.TEXTURE_MAX_ANISOTROPY_EXT, how.maxAnisotropy);
        }
        return { sampler, letGo: () => gl.deleteSampler(sampler) };
    },

    texture(how) {
        const [wide, high, layers = 1] = how.size;
        const format = formats[how.format];
        if (how.sampleCount > 1) {
            const store = gl.createRenderbuffer();
            gl.bindRenderbuffer(gl.RENDERBUFFER, store);
            gl.renderbufferStorageMultisample(gl.RENDERBUFFER, how.sampleCount, format.inside, wide, high);
            return { store, wide, high, format, letGo: () => gl.deleteRenderbuffer(store) };
        }
        const [texture, sizes] = [gl.createTexture(), how.mipLevelCount ?? 1];
        const target = layers > 1 ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D;
        gl.bindTexture(target, texture);
        if (layers > 1) gl.texStorage3D(target, sizes, format.inside, wide, high, layers);
        else gl.texStorage2D(target, sizes, format.inside, wide, high);
        return { texture, target, wide, high, format, letGo: () => gl.deleteTexture(texture) };
    },

    /** A list is a texture, as shaders of WebGL have nothing else that is long enough. */
    buffer({ size, usage }) {
        if (usage & (FOR_TRIANGLES | FOR_CORNERS | FOR_NUMBERS)) {
            const target = usage & FOR_TRIANGLES ? gl.ELEMENT_ARRAY_BUFFER : usage & FOR_CORNERS ? gl.ARRAY_BUFFER : gl.UNIFORM_BUFFER;
            const buffer = gl.createBuffer();
            gl.bindBuffer(target, buffer);
            gl.bufferData(target, size, gl.DYNAMIC_DRAW);
            return { buffer, target, letGo: () => gl.deleteBuffer(buffer) };
        }
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32UI, LIST_WIDE, Math.ceil(size / BYTES_OF_ROW));
        return { texture, target: gl.TEXTURE_2D, isList: true, letGo: () => gl.deleteTexture(texture) };
    },

    pipeline(how) {
        const isPressed = how.primitive.unclippedDepth === true;
        const program = programFor(how, isPressed);
        const [colour] = how.fragment?.targets ?? [];
        return { ...program, colour, depth: how.depthStencil, side: how.primitive.cullMode ?? "none", lists: how.vertex.buffers ?? [], letGo: () => leave(program) };
    },
};

/** A program with its places. Pipelines that only mix colours in another way share one. */
function programFor(how, isPressed) {
    const name = `${isPressed}${how.corners}${how.dots}`;
    if (programs.has(name)) {
        programs.get(name).users.count += 1;
        return programs.get(name);
    }
    const known = [isPressed && !extras.pressed ? "#define PRESSED\n" : "", extras.clip ? "#define ZERO_TO_ONE\n" : ""];
    const program = gl.createProgram();
    for (const [kind, code] of [[gl.VERTEX_SHADER, how.corners], [gl.FRAGMENT_SHADER, how.dots]]) {
        const shader = gl.createShader(kind);
        gl.shaderSource(shader, code.replace("\n", `\n${known.join("")}`));
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const said = gl.getAttachedShaders(program).map((one) => gl.getShaderInfoLog(one));
        throw new Error(`WebGL refused a shader: ${gl.getProgramInfoLog(program)} ${said.join(" ")}`);
    }
    gl.useProgram(program);
    let unit = 0;
    const places = how.places.map(([called, wants, number, sampler]) => {
        if (wants === "numbers") {
            gl.uniformBlockBinding(program, gl.getUniformBlockIndex(program, called), number);
            return { wants, number };
        }
        gl.uniform1i(gl.getUniformLocation(program, called), unit);
        return { wants, number, sampler, unit: unit++ };
    });
    const made = { program, places, isPressed, first: gl.getUniformLocation(program, "first_thing"), name, users: { count: 1 } };
    programs.set(name, made);
    return made;
}

/** The last pipeline that leaves a program takes it off the card. */
function leave({ program, name, users }) {
    users.count -= 1;
    if (users.count > 0) return;
    programs.delete(name);
    gl.deleteProgram(program);
}

function make(at, count) {
    const how = JSON.parse(text(at, count));
    return keep(makers[how.make](how));
}

/** `parts` has four numbers for each place: which place, which thing, and which part of it. */
function join(layout, at, count) {
    const parts = new Uint32Array(memory().buffer, at >>> 0, count >>> 0);
    const all = [];
    for (let i = 0; i < parts.length; i += 4) {
        all[parts[i]] = { thing: things[parts[i + 1]], from: parts[i + 2], size: parts[i + 3] };
    }
    return keep(all);
}

/** A framebuffer holds on to what is in it, so it goes before that does. */
function forget(thing) {
    for (const [name, frame] of frames) {
        if (!frame.uses.includes(thing)) continue;
        gl.deleteFramebuffer(frame.buffer);
        frames.delete(name);
    }
}

function drop(number) {
    forget(things[number]);
    things[number]?.letGo?.();
    letGo(number);
}

/** Writes `count` things of so many bytes each. */
const fill = (each) => (number, at, count) => {
    const [thing, size] = [things[number], count * each];
    if (!thing.isList) {
        gl.bindBuffer(thing.target, thing.buffer);
        gl.bufferSubData(thing.target, 0, bytes(at, size));
        return;
    }
    gl.bindTexture(gl.TEXTURE_2D, thing.texture);
    const rows = Math.floor(size / BYTES_OF_ROW);
    const write = (y, wide, high, numbers) =>
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, wide, high, gl.RGBA_INTEGER, gl.UNSIGNED_INT, numbers);
    if (rows > 0) write(0, LIST_WIDE, rows, new Uint32Array(memory().buffer, at >>> 0, rows * LIST_WIDE * 4));
    const done = rows * BYTES_OF_ROW;
    if (done === size) return;
    // The last row ends anywhere, and a dot has to be whole.
    const last = new Uint8Array(Math.ceil((size - done) / 16) * 16);
    last.set(bytes((at >>> 0) + done, size - done));
    write(rows, last.length / 16, 1, new Uint32Array(last.buffer));
};

/** What is drawn on, by the things in it. */
function frameOf(colour, depth, layer) {
    const name = `${things.indexOf(colour)} ${things.indexOf(depth)} ${layer}`;
    const known = frames.get(name);
    if (known && known.uses[0] === colour && known.uses[1] === depth) return known.buffer;
    const buffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    for (const [place, thing] of [[gl.COLOR_ATTACHMENT0, colour], [gl.DEPTH_ATTACHMENT, depth]]) {
        if (!thing) continue;
        if (thing.store) gl.framebufferRenderbuffer(gl.FRAMEBUFFER, place, gl.RENDERBUFFER, thing.store);
        else if (thing.target === gl.TEXTURE_2D) gl.framebufferTexture2D(gl.FRAMEBUFFER, place, thing.target, thing.texture, 0);
        else gl.framebufferTextureLayer(gl.FRAMEBUFFER, place, thing.texture, 0, layer);
    }
    frames.set(name, { buffer, uses: [colour, depth] });
    return buffer;
}

/** The page has its lowest row first, so a picture for it is drawn on another one before. */
function onto(number) {
    if (number !== 0) return things[number];
    const [wide, high] = [gl.canvas.width, gl.canvas.height];
    if (screen?.wide !== wide || screen.high !== high) {
        if (screen) {
            forget(screen);
            screen.letGo();
        }
        screen = makers.texture({ size: [wide, high], format: "screen" });
        things[0] = screen;
    }
    isScreenDrawn = true;
    return screen;
}

function begin(how) {
    const [first] = how.colorAttachments;
    const colour = first && onto(first.view);
    const joined = first?.resolveTarget === undefined ? undefined : onto(first.resolveTarget);
    const depths = how.depthStencilAttachment;
    const depth = depths && things[depths.view];
    pass = { colour, joined, wide: (colour ?? depth).wide, high: (colour ?? depth).high };
    gl.bindFramebuffer(gl.FRAMEBUFFER, frameOf(colour, depth, depths?.part?.baseArrayLayer ?? 0));
    gl.viewport(0, 0, pass.wide, pass.high);
    gl.disable(gl.SCISSOR_TEST);
    gl.colorMask(true, true, true, true);
    gl.depthMask(true);
    if (first?.loadOp === "clear") gl.clearBufferfv(gl.COLOR, 0, first.clearValue ?? [0, 0, 0, 0]);
    if (depths?.depthLoadOp === "clear") gl.clearBufferfv(gl.DEPTH, 0, [depths.depthClearValue]);
    pipeline = undefined;
    isHanded = false;
}

function copy(from, to, what) {
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, from);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, to.buffer);
    gl.disable(gl.SCISSOR_TEST);
    gl.blitFramebuffer(0, 0, to.wide, to.high, 0, 0, to.wide, to.high, what, gl.NEAREST);
}

function end() {
    if (!pass.joined) return;
    const { colour, joined, wide, high } = pass;
    copy(frameOf(colour, undefined, 0), { buffer: frameOf(joined, undefined, 0), wide, high }, gl.COLOR_BUFFER_BIT);
}

function joinDepths(from, to) {
    const { wide, high } = things[to];
    const buffer = frameOf(undefined, things[to], 0);
    copy(frameOf(undefined, things[from], 0), { buffer, wide, high }, gl.DEPTH_BUFFER_BIT);
}

function use(number) {
    pipeline = things[number];
    isHanded = false;
    const { colour, depth, side } = pipeline;
    gl.useProgram(pipeline.program);
    if (depth) {
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl[COMPARES[depth.depthCompare]]);
        gl.depthMask(depth.depthWriteEnabled);
    } else gl.disable(gl.DEPTH_TEST);
    if (extras.pressed) gl[pipeline.isPressed ? "enable" : "disable"](extras.pressed.DEPTH_CLAMP_EXT);
    if (side === "none") gl.disable(gl.CULL_FACE);
    else {
        gl.enable(gl.CULL_FACE);
        gl.cullFace(side === "back" ? gl.BACK : gl.FRONT);
    }
    const written = colour?.writeMask ?? 15;
    gl.colorMask((written & 1) > 0, (written & 2) > 0, (written & 4) > 0, (written & 8) > 0);
    if (!colour?.blend) return gl.disable(gl.BLEND);
    const { color: light, alpha: solid } = colour.blend;
    gl.enable(gl.BLEND);
    const factors = [light.srcFactor, light.dstFactor, solid.srcFactor ?? "one", solid.dstFactor ?? "zero"];
    gl.blendFuncSeparate(...factors.map((one) => gl[FACTORS[one]]));
    gl.blendEquationSeparate(light.operation === "reverse-subtract" ? gl.FUNC_REVERSE_SUBTRACT : gl.FUNC_ADD, gl.FUNC_ADD);
}

/** Hands over what the program of this pipeline looks at, once the game has said both. */
function handOver() {
    if (isHanded) return;
    isHanded = true;
    for (const { wants, number, sampler, unit } of pipeline.places) {
        const { thing, from, size } = group[number];
        if (wants === "numbers") {
            if (size) gl.bindBufferRange(gl.UNIFORM_BUFFER, number, thing.buffer, from, size);
            else gl.bindBufferBase(gl.UNIFORM_BUFFER, number, thing.buffer);
            continue;
        }
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(thing.target, thing.texture);
        gl.bindSampler(unit, sampler < 0 ? nearest : group[sampler].thing.sampler);
    }
    // Whatever is changed next is none of these.
    gl.activeTexture(gl.TEXTURE0 + LAST_UNIT);
}

const LAST_UNIT = 31;
const KINDS = { float32x2: 2, float32x3: 3, float32x4: 4 };

function drawThings(count, many, first, from) {
    handOver();
    const used = new Set();
    pipeline.lists.forEach((list, slot) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, corners[slot].buffer);
        const isForThings = list.stepMode === "instance";
        // WebGL counts the things of each order from 0.
        const begins = isForThings ? from * list.arrayStride : 0;
        for (const { format, offset, shaderLocation: place } of list.attributes) {
            used.add(place);
            gl.enableVertexAttribArray(place);
            gl.vertexAttribPointer(place, KINDS[format], gl.FLOAT, false, list.arrayStride, begins + offset);
            gl.vertexAttribDivisor(place, isForThings ? 1 : 0);
        }
    });
    leaveOut(used);
    if (pipeline.first) gl.uniform1ui(pipeline.first, from);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, triangles.buffer);
    gl.drawElementsInstanced(gl.TRIANGLES, count, gl.UNSIGNED_INT, first * 4, many);
}

/** Places for corners that this pipeline does not use may lead to a list that is gone. */
function leaveOut(used) {
    for (let place = 0; place < 7; place++) if (!used.has(place)) gl.disableVertexAttribArray(place);
}

function drawPlain(count) {
    handOver();
    leaveOut(new Set());
    gl.drawArrays(gl.TRIANGLES, 0, count);
}

const SHOW = [
    `#version 300 es
void main() { gl_Position = vec4(float(gl_VertexID & 1) * 4.0 - 1.0, float(gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0); }`,
    `#version 300 es
precision highp float;
uniform sampler2D look;
out vec4 dot_0;
void main() {
    ivec2 at = ivec2(gl_FragCoord.xy);
    vec3 light = texelFetch(look, ivec2(at.x, textureSize(look, 0).y - 1 - at.y), 0).rgb;
    vec3 bright = 1.055 * pow(light, vec3(1.0 / 2.4)) - 0.055;
    dot_0 = vec4(mix(bright, light * 12.92, lessThanEqual(light, vec3(0.0031308))), 1.0);
}`,
];

/** Puts what was drawn onto the page: the right way up, and encoded for the eye, as the page itself does not. */
function send() {
    const all = orders;
    orders = [];
    for (const [what, given] of all) what(...given);
    // WebGL only says what went wrong when it is asked, which takes long. `rubra web` does.
    const wrong = isChecked ? gl.getError() : 0;
    if (wrong) throw new Error(`WebGL refused something: ${wrong}`);
    if (!isScreenDrawn) return;
    isScreenDrawn = false;
    showing ??= programFor({ corners: SHOW[0], dots: SHOW[1], places: [["look", "picture", 0, -1]] }, false);
    pipeline = { ...showing, lists: [] };
    group = [{ thing: screen }];
    isHanded = false;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, screen.wide, screen.high);
    for (const one of [gl.SCISSOR_TEST, gl.DEPTH_TEST, gl.CULL_FACE, gl.BLEND]) gl.disable(one);
    gl.colorMask(true, true, true, true);
    gl.useProgram(showing.program);
    drawPlain(3);
}

function writeDots(number, level, x, y, wide, high, row, at, count) {
    const { target, texture, format, wide: whole, high: all } = things[number];
    gl.bindTexture(target, texture);
    if (format.isPacked) {
        // WebGPU counts whole blocks, also where a small size ends within one.
        const [right, below] = [Math.max(1, whole >> level), Math.max(1, all >> level)];
        const size = [Math.min(wide, right), Math.min(high, below)];
        return gl.compressedTexSubImage2D(target, level, x, y, ...size, format.inside, bytes(at, count));
    }
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, row / 4);
    gl.texSubImage2D(target, level, x, y, wide, high, format.outside, format.kind, bytes(at, count));
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0);
}

function makeSizes(number) {
    gl.bindTexture(gl.TEXTURE_2D, things[number].texture);
    gl.generateMipmap(gl.TEXTURE_2D);
}

/** The dots of a texture, row after row, with red first. */
function look(number, at) {
    const { wide, high } = things[number];
    gl.bindFramebuffer(gl.FRAMEBUFFER, frameOf(things[number], undefined, 0));
    gl.readPixels(0, 0, wide, high, gl.RGBA, gl.UNSIGNED_BYTE, bytes(at, wide * high * 4));
}

/** What the features of WebGPU are called in WebGL. */
function has(name) {
    const { s3tc, s3tcForEyes, bptc, astc } = extras;
    if (name === "webgl") return true;
    if (name === "depth-from-zero") return Boolean(extras.clip);
    if (name === "texture-compression-bc") return Boolean(s3tc && s3tcForEyes && bptc);
    return name === "texture-compression-astc" && Boolean(astc);
}

/** What the game can call. */
function calls(getMemory, readBytes, readText) {
    [memory, bytes, text] = [getMemory, readBytes, readText];
    return {
        rubra_make: make,
        rubra_group: join,
        rubra_drop: drop,
        rubra_fill: fill(4),
        rubra_fill_whole: fill(4),
        rubra_fill_corners: fill(64),
        rubra_has: (at, count) => Number(has(text(at, count))),
        rubra_make_sizes: makeSizes,
        rubra_join_depths: later(joinDepths),
        rubra_draw_onto: writeDots,
        rubra_begin: (at, count) => orders.push([begin, [JSON.parse(text(at, count))]]),
        rubra_end: later(end),
        rubra_send: send,
        rubra_use: later(use),
        rubra_hand: later((number) => ([group, isHanded] = [things[number], false])),
        rubra_corners: later((slot, buffer) => (corners[slot] = things[buffer])),
        rubra_triangles: later((buffer) => (triangles = things[buffer])),
        rubra_cut: later((x, y, wide, high) => {
            gl.enable(gl.SCISSOR_TEST);
            gl.scissor(x, y, wide, high);
        }),
        rubra_draw: later(drawThings),
        rubra_draw_plain: later(drawPlain),
        rubra_look: look,
    };
}

export function openWebgl(canvas, tell) {
    const how = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" };
    gl = canvas.getContext("webgl2", how);
    // Without this light cannot go beyond white. Every card of the last ten years has it.
    if (!gl?.getExtension("EXT_color_buffer_float")) return undefined;
    canvas.addEventListener("webglcontextlost", () => tell("The card was lost.\nReload the page to go on."));
    const names = {
        clip: "EXT_clip_control",
        pressed: "EXT_depth_clamp",
        slanted: "EXT_texture_filter_anisotropic",
        s3tc: "WEBGL_compressed_texture_s3tc",
        s3tcForEyes: "WEBGL_compressed_texture_s3tc_srgb",
        bptc: "EXT_texture_compression_bptc",
        astc: "WEBGL_compressed_texture_astc",
    };
    const asked = new URLSearchParams(location.search);
    isChecked = asked.has("checked");
    for (const [name, called] of Object.entries(names)) {
        // An address with `&bare` leaves out what only some browsers have, to see that it goes without.
        if (name === "slanted" || !asked.has("bare")) extras[name] = gl.getExtension(called);
    }
    if (extras.clip) extras.clip.clipControlEXT(extras.clip.LOWER_LEFT_EXT, extras.clip.ZERO_TO_ONE_EXT);
    formats = listFormats();
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    // The shaders turn everything upside down, and so also which way around a triangle goes.
    gl.frontFace(gl.CW);
    nearest = gl.createSampler();
    for (const side of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.samplerParameteri(nearest, side, gl.NEAREST);
    gl.activeTexture(gl.TEXTURE0 + LAST_UNIT);
    return calls;
}

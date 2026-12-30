// Hands what a browser has on to a game in WebAssembly: its card, its frames and its files. Whatever can be
// decided in Blood is decided there, so this only makes what it is told to make.

import { calls, files, gather, openStorage } from "./player.js";

const canvas = document.getElementById("game");
const note = document.getElementById("note");
const words = new TextDecoder();
const letters = new TextEncoder();

/** Everything on the card, by the number that the game knows it by. 0 is nothing. */
const things = [null];
const free = [];

let memory;
let device;
let context;
let screenFormat;
let orders;
let pass;
let hasFailed = false;

const bytes = (at, count) => new Uint8Array(memory.buffer, at >>> 0, count >>> 0);
const text = (at, count) => words.decode(bytes(at, count));

function tell(why) {
    hasFailed = true;
    note.textContent = why;
    console.error(why);
}

function keep(thing) {
    const number = free.pop() ?? things.length;
    things[number] = thing;
    return number;
}

/** What the game describes as JSON. "screen" stands for how dots of this screen are kept. */
const makers = {
    shader: (how) => device.createShaderModule({ code: how.code }),
    layout: (how) => device.createBindGroupLayout(how),
    sampler: (how) => device.createSampler(how),
    texture: (how) => device.createTexture(how),
    buffer: (how) => device.createBuffer(how),
    pipeline(how) {
        const module = things[how.shader];
        how.layout = device.createPipelineLayout({ bindGroupLayouts: [things[how.layout]] });
        how.vertex.module = module;
        if (how.fragment) how.fragment.module = module;
        return device.createRenderPipeline(how);
    },
};

function make(at, count) {
    const how = JSON.parse(text(at, count), (_, value) => (value === "screen" ? screenFormat : value));
    return keep(makers[how.make](how));
}

/** What a shader gets at a place: a part of a buffer, a sampler, or a texture as a whole. */
function handed(thing, offset, size) {
    if (thing instanceof GPUBuffer) return { buffer: thing, offset, size: size || undefined };
    if (thing instanceof GPUTexture) return (thing.whole ??= thing.createView());
    return thing;
}

/** `parts` has four numbers for each place: which place, which thing, and which part of it. */
function group(layout, at, count) {
    const parts = new Uint32Array(memory.buffer, at >>> 0, count >>> 0);
    const entries = [];
    for (let i = 0; i < parts.length; i += 4) {
        entries.push({ binding: parts[i], resource: handed(things[parts[i + 1]], parts[i + 2], parts[i + 3]) });
    }
    return keep(device.createBindGroup({ layout: things[layout], entries }));
}

/** Writes `count` things of so many bytes each. */
const fill = (each) => (buffer, at, count) => {
    device.queue.writeBuffer(things[buffer], 0, bytes(at, count * each));
};

function drop(number) {
    things[number]?.destroy?.();
    things[number] = null;
    free.push(number);
}

/** The picture of the screen changes with each frame, and is number 0. */
function viewed(number, how) {
    if (number === 0) return context.getCurrentTexture().createView({ format: screenFormat });
    return things[number].createView(how ?? { mipLevelCount: 1 });
}

function beginPass(at, count) {
    const how = JSON.parse(text(at, count));
    orders ??= device.createCommandEncoder();
    for (const one of how.colorAttachments) {
        one.view = viewed(one.view);
        if (one.resolveTarget !== undefined) one.resolveTarget = viewed(one.resolveTarget);
    }
    const depth = how.depthStencilAttachment;
    if (depth) depth.view = viewed(depth.view, depth.part);
    pass = orders.beginRenderPass(how);
}

function send() {
    if (orders) device.queue.submit([orders.finish()]);
    orders = undefined;
}

/** Shaders of what a browser cannot do by itself, each over a whole picture. */
const COVER = `
@vertex fn cover(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
    return vec4f(f32(i & 1u) * 4.0 - 1.0, f32(i >> 1u) * 4.0 - 1.0, 0.0, 1.0);
}
`;
const HALVE = `${COVER}
@group(0) @binding(0) var larger: texture_2d<f32>;
@group(0) @binding(1) var between: sampler;
@fragment fn paint(@builtin(position) dot: vec4f) -> @location(0) vec4f {
    let size = max(vec2f(textureDimensions(larger)) / 2.0, vec2f(1.0));
    return textureSampleLevel(larger, between, dot.xy / floor(size), 0.0);
}
`;
const JOIN = `${COVER}
@group(0) @binding(0) var samples: texture_depth_multisampled_2d;
@fragment fn paint(@builtin(position) dot: vec4f) -> @builtin(frag_depth) f32 {
    return textureLoad(samples, vec2i(dot.xy), 0);
}
`;

/** Pipelines for these, by the format that they draw onto. */
const covers = new Map();

function coverFor(code, format) {
    if (covers.has(format)) return covers.get(format);
    const module = device.createShaderModule({ code });
    const isDepth = format.startsWith("depth");
    const made = device.createRenderPipeline({
        layout: "auto",
        vertex: { module },
        fragment: { module, targets: isDepth ? [] : [{ format }] },
        depthStencil: isDepth ? { format, depthWriteEnabled: true, depthCompare: "always" } : undefined,
    });
    covers.set(format, made);
    return made;
}

function cover(encoder, pipeline, resources, onto) {
    const entries = resources.map((resource, binding) => ({ binding, resource }));
    const covering = encoder.beginRenderPass(onto);
    covering.setPipeline(pipeline);
    covering.setBindGroup(0, device.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries }));
    covering.draw(3);
    covering.end();
}

let between;

/** Every smaller size of a texture is the one before it, looked at in the middle between its dots. */
function makeSizes(number) {
    const texture = things[number];
    const encoder = device.createCommandEncoder();
    const pipeline = coverFor(HALVE, texture.format);
    between ??= device.createSampler({ minFilter: "linear", magFilter: "linear" });
    const sized = (baseMipLevel) => texture.createView({ baseMipLevel, mipLevelCount: 1 });
    for (let level = 1; level < texture.mipLevelCount; level++) {
        const colours = { view: sized(level), loadOp: "clear", storeOp: "store" };
        cover(encoder, pipeline, [sized(level - 1), between], { colorAttachments: [colours] });
    }
    device.queue.submit([encoder.finish()]);
}

function joinDepths(from, onto) {
    const [samples, joined] = [things[from], things[onto]];
    const depths = { view: joined.createView(), depthLoadOp: "clear", depthClearValue: 0, depthStoreOp: "store" };
    const pass = { colorAttachments: [], depthStencilAttachment: depths };
    cover(orders, coverFor(JOIN, joined.format), [samples.createView()], pass);
}

/** The dots of a texture, row after row, with red first. */
async function look(number, at) {
    const texture = things[number];
    const { width, height } = texture;
    const row = Math.ceil((width * 4) / 256) * 256;
    const buffer = device.createBuffer({ size: row * height, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
    orders ??= device.createCommandEncoder();
    orders.copyTextureToBuffer({ texture }, { buffer, bytesPerRow: row }, { width, height });
    send();
    await buffer.mapAsync(GPUMapMode.READ);
    const from = new Uint8Array(buffer.getMappedRange());
    const into = bytes(at, width * height * 4);
    const isBlueFirst = texture.format.startsWith("bgra");
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width * 4; x += 4) {
            const [here, there] = [y * row + x, y * width * 4 + x];
            into[there] = from[here + (isBlueFirst ? 2 : 0)];
            into[there + 1] = from[here + 1];
            into[there + 2] = from[here + (isBlueFirst ? 0 : 2)];
            into[there + 3] = from[here + 3];
        }
    }
    buffer.destroy();
}

/** Waits for the next frame, and says what is new: the time, the size, and whether the page is seen. A page
    that is hidden gets one frame more, in which the game can save, and then none until it is seen again. */
function frame(at) {
    if (!hasFailed) note.textContent = "";
    return new Promise((done) => {
        let isDone = false;
        const hide = () => document.hidden && begin(performance.now());
        const begin = (now) => {
            if (isDone) return;
            isDone = true;
            document.removeEventListener("visibilitychange", hide);
            const sharpness = devicePixelRatio;
            const [wide, high] = [canvas.clientWidth, canvas.clientHeight];
            canvas.width = Math.max(1, Math.round(wide * sharpness));
            canvas.height = Math.max(1, Math.round(high * sharpness));
            const states = [!document.hidden, document.hasFocus(), document.fullscreenElement !== null];
            const facts = new Float64Array(memory.buffer, at >>> 0, 8);
            facts.set([now / 1000, wide, high, sharpness, ...states.map(Number), gather()]);
            done();
        };
        document.addEventListener("visibilitychange", hide);
        requestAnimationFrame(begin);
    });
}

const game = {
    rubra_frame: new WebAssembly.Suspending(frame),
    rubra_look: new WebAssembly.Suspending(look),
    rubra_now: () => performance.now(),
    rubra_wall: () => Date.now(),
    rubra_say: (at, count) => console.log(text(at, count).trimEnd()),
    rubra_tell: (at, count) => tell(text(at, count)),
    rubra_fill_screen(yes) {
        const asked = yes ? document.documentElement.requestFullscreen?.() : document.exitFullscreen?.();
        asked?.catch((why) => console.warn(`The browser refused: ${why.message}`));
    },
    rubra_title: (at, count) => (document.title = text(at, count)),
    rubra_file_size: (at, count) => files.get(text(at, count))?.length ?? -1,
    rubra_file_read: (at, count, into, size) => bytes(into, size).set(files.get(text(at, count))),
    rubra_make: make,
    rubra_group: group,
    rubra_drop: drop,
    rubra_fill: fill(4),
    rubra_fill_whole: fill(4),
    rubra_fill_corners: fill(64),
    rubra_has: (at, count) => Number(device.features.has(text(at, count))),
    rubra_make_sizes: makeSizes,
    rubra_join_depths: joinDepths,
    rubra_draw_onto(number, level, x, y, width, height, row, at, count) {
        const texture = things[number];
        const place = { texture, mipLevel: level, origin: { x, y } };
        device.queue.writeTexture(place, bytes(at, count), { bytesPerRow: row }, { width, height });
    },
    rubra_begin: beginPass,
    rubra_end: () => pass.end(),
    rubra_send: send,
    rubra_use: (pipeline) => pass.setPipeline(things[pipeline]),
    rubra_hand: (group) => pass.setBindGroup(0, things[group]),
    rubra_corners: (slot, buffer) => pass.setVertexBuffer(slot, things[buffer]),
    rubra_triangles: (buffer) => pass.setIndexBuffer(things[buffer], "uint32"),
    rubra_cut: (x, y, wide, high) => pass.setScissorRect(x, y, wide, high),
    rubra_draw: (count, many, first, from) => pass.drawIndexed(count, many, first, 0, from),
    rubra_draw_plain: (count) => pass.draw(count),
    ...calls(() => memory, bytes, text),
};

/** All files beside the game. Their names are in `files.json`. */
async function fetchFiles() {
    const names = await (await fetch("files.json")).json();
    let there = 0;
    const getting = names.map(async (name) => {
        const answer = await fetch(name.split("/").map(encodeURIComponent).join("/"));
        if (!answer.ok) throw new Error(`${name} cannot be loaded: ${answer.status}`);
        files.set(name, new Uint8Array(await answer.arrayBuffer()));
        note.textContent = `Loading ${++there} of ${names.length}`;
    });
    // The names themselves, for whoever wants to list them. No game has a file without a name.
    files.set("", letters.encode(names.join("\n")));
    await Promise.all(getting);
}

/** Asks for the card. What is only there on some is taken where it is. */
async function openCard() {
    const adapter = await navigator.gpu?.requestAdapter({ powerPreference: "high-performance" });
    if (!adapter) throw new Error("This browser has no WebGPU, which this game needs.");
    const wanted = ["depth-clip-control", "texture-compression-bc", "texture-compression-astc"];
    device = await adapter.requestDevice({ requiredFeatures: wanted.filter((one) => adapter.features.has(one)) });
    device.addEventListener("uncapturederror", (event) => tell(`The card refused something:\n${event.error.message}`));
    device.lost.then((why) => tell(`The card was lost:\n${why.message}\nReload the page to go on.`));
    const format = navigator.gpu.getPreferredCanvasFormat();
    screenFormat = `${format}-srgb`;
    context = canvas.getContext("webgpu");
    context.configure({ device, format, viewFormats: [screenFormat], alphaMode: "opaque" });
}

async function play() {
    if (!WebAssembly.Suspending) {
        throw new Error("This browser is too old for this game.\nChrome 137, Firefox 153, Safari 27 or later can play it.");
    }
    const loading = WebAssembly.compileStreaming(fetch("game.wasm"));
    const storing = openStorage(document.body.dataset.game);
    const [program] = await Promise.all([loading, fetchFiles(), openCard(), storing]);
    const { exports } = await WebAssembly.instantiate(program, { env: game });
    memory = exports.memory;
    exports.__wasm_call_ctors?.();
    const gave = await WebAssembly.promising(exports.rubra_play)();
    if (hasFailed) return;
    if (gave !== 0) return tell(`The game ended with ${gave}.`);
    // A page cannot close itself, so it offers the game again.
    note.textContent = "The game has ended.\nClick or press a key to play it again.";
    for (const name of ["pointerdown", "keydown"]) addEventListener(name, () => location.reload(), { once: true });
}

play().catch((wrong) => tell(wrong.message));

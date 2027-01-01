// Hands what a browser has on to a game in WebAssembly: its card, its frames and its files. Whatever can be
// decided in Blood is decided there, so this only makes what it is told to make.

import { calls, files, gather, openStorage } from "./player.js";
import { openWebgl } from "./webgl.js";
import { openWebgpu } from "./webgpu.js";

const canvas = document.getElementById("game");
const note = document.getElementById("note");
/** The folder of the game when it is a part of a page with words of its own, see README.md. */
const within = canvas.dataset.embed;
const folder = within ?? "";
const words = new TextDecoder();
const letters = new TextEncoder();

let memory;
let hasFailed = false;

const bytes = (at, count) => new Uint8Array(memory.buffer, at >>> 0, count >>> 0);
const text = (at, count) => words.decode(bytes(at, count));

const say = (name, detail) => canvas.dispatchEvent(new CustomEvent(name, { detail }));

function tell(why) {
    hasFailed = true;
    note.textContent = why;
    // Also on the canvas, for a page that begins to listen later.
    canvas.dataset.failed = why;
    say("rubra-failed", why);
    console.error(why);
}

/** In a page the game rests while the page asks it to, and while it is scrolled out of sight. */
let isStopped = false;
let isInSight = true;
let goOn = () => {};
if (within !== undefined) {
    canvas.addEventListener("rubra-stop", (event) => ((isStopped = event.detail), goOn()));
    new IntersectionObserver((seen) => ((isInSight = seen.at(-1).isIntersecting), goOn())).observe(canvas);
}

async function mayGoOn() {
    while (isStopped || !isInSight) await new Promise((done) => (goOn = done));
}

/** How many frames the game has asked for. */
let asked = 0;

/** A page that has the game in it learns that there is something to see. */
function drawn() {
    if (hasFailed) return;
    canvas.dataset.drawn = "";
    say("rubra-drawn");
}

/** Waits for the next frame, and says what is new: the time, the size, and whether the page is seen. A page
    that is hidden gets one frame more, in which the game can save, and then none until it is seen again. */
function frame(at) {
    if (!hasFailed) note.textContent = "";
    // A game that asks for its second frame has drawn its first, which is on the screen with the next one.
    asked += 1;
    if (asked === 2) requestAnimationFrame(drawn);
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
        mayGoOn().then(() => {
            document.addEventListener("visibilitychange", hide);
            requestAnimationFrame(begin);
        });
    });
}

/** What the game can call. It is made only once it is known that the browser can do what it takes. */
function game() {
    return {
        rubra_frame: new WebAssembly.Suspending(frame),
        rubra_now: () => performance.now(),
        rubra_wall: () => Date.now(),
        rubra_say: (at, count) => console.log(text(at, count).trimEnd()),
        rubra_tell: (at, count) => tell(text(at, count)),
        rubra_fill_screen(yes) {
            const asked = yes ? document.documentElement.requestFullscreen?.() : document.exitFullscreen?.();
            asked?.catch((why) => console.warn(`The browser refused: ${why.message}`));
        },
        rubra_title(at, count) {
            // The title of a page with words of its own stays, and the page shows what the game says.
            // The picture is called as the game calls itself.
            if (within !== undefined) say("rubra-title", text(at, count));
            else canvas.ariaLabel = document.title = text(at, count);
        },
        rubra_file_size: (at, count) => files.get(text(at, count))?.length ?? -1,
        rubra_file_read: (at, count, into, size) => bytes(into, size).set(files.get(text(at, count))),
        ...calls(() => memory, bytes, text),
    };
}

/** All files beside the game. Their names are in `files.json`. */
async function fetchFiles() {
    const names = await (await fetch(`${folder}files.json`)).json();
    let there = 0;
    const getting = names.map(async (name) => {
        const answer = await fetch(folder + name.split("/").map(encodeURIComponent).join("/"));
        if (!answer.ok) throw new Error(`${name} cannot be loaded: ${answer.status}`);
        files.set(name, new Uint8Array(await answer.arrayBuffer()));
        note.textContent = `Loading ${++there} of ${names.length}`;
    });
    // What the address says behind `?start=` is a file of the game by this name, so that a page with the game
    // in it can say where it is to begin.
    const start = new URLSearchParams(location.search).get("start");
    if (start !== null && !names.includes("page/start")) files.set("page/start", letters.encode(start));
    // The names themselves, for whoever wants to list them. No game has a file without a name.
    files.set("", letters.encode(names.join("\n")));
    await Promise.all(getting);
}

/** The game itself. Not every host says that it is WebAssembly, and only then a browser reads it as it comes. */
async function fetchProgram() {
    const answer = await fetch(`${folder}game.wasm`);
    if (!answer.ok) throw new Error(`The game cannot be loaded: ${answer.status}`);
    const isNamed = answer.headers.get("content-type")?.startsWith("application/wasm");
    return isNamed ? WebAssembly.compileStreaming(answer) : WebAssembly.compile(await answer.arrayBuffer());
}

/** WebGPU, or WebGL 2 where there is none. An address with `?webgl` asks for that. */
async function openCard() {
    const isOlder = new URLSearchParams(location.search).has("webgl");
    const card = (isOlder ? undefined : await openWebgpu(canvas, tell)) ?? openWebgl(canvas, tell);
    if (!card) throw new Error("This browser has neither WebGPU nor WebGL 2, and this game needs one of them.");
    return card;
}

async function play() {
    if (!WebAssembly.Suspending) {
        throw new Error("This browser is too old for this game.\nChrome 137, Firefox 153, Safari 27 or later can play it.");
    }
    const loading = fetchProgram();
    // A game within a page keeps nothing.
    const storing = within === undefined ? openStorage(document.body.dataset.game) : undefined;
    const [program, card] = await Promise.all([loading, openCard(), fetchFiles(), storing]);
    const { exports } = await WebAssembly.instantiate(program, { env: { ...game(), ...card(() => memory, bytes, text) } });
    memory = exports.memory;
    exports.__wasm_call_ctors?.();
    const gave = await WebAssembly.promising(exports.rubra_play)();
    if (hasFailed || (within !== undefined && gave === 0)) return;
    if (gave !== 0) return tell(`The game ended with ${gave}.`);
    // A page cannot close itself, so it offers the game again.
    note.textContent = "The game has ended.\nClick or press a key to play it again.";
    for (const name of ["pointerdown", "keydown"]) addEventListener(name, () => location.reload(), { once: true });
}

play().catch((wrong) => tell(wrong.message));

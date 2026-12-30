// Keeps the time of every engine in a browser in the same way. An engine asks for each frame with
// requestAnimationFrame. This gives it the next one at once, and not when the display is due, but with WebGPU never
// lets it be more than two pictures ahead of the card. The clock begins and ends when the card has done all that
// came before.

const WARM = 120;
const FRAMES = 600;
/** WebGL says late that a picture is done, so waiting for it would be most of what is timed. */
const AHEAD_IN_WEBGL = 60;

let device;
let gl;
let count = 0;
let began;
const waiting = [];

const askForDevice = GPUAdapter.prototype.requestDevice;
GPUAdapter.prototype.requestDevice = async function (...how) {
    device = await askForDevice.apply(this, how);
    return device;
};
const askForContext = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function (kind, ...how) {
    const context = askForContext.call(this, kind, ...how);
    if (kind === "webgl2") gl = context;
    return context;
};

/** Goes on after everything else that waits, without the pause that a timer has. */
const soon = () =>
    new Promise((go) => {
        const { port1, port2 } = new MessageChannel();
        port1.onmessage = go;
        port2.postMessage(0);
    });

async function doneInWebgl() {
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    while (gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) await soon();
    gl.deleteSync(fence);
}

const done = () => (gl ? doneInWebgl() : device?.queue.onSubmittedWorkDone());

async function give(frame) {
    // Until the card is there nothing is drawn, and nothing counts.
    if (device || gl) {
        waiting.push(done());
        if (count === WARM || count === WARM + FRAMES) await Promise.all(waiting.splice(0));
        if (count === WARM) began = performance.now();
        if (count === WARM + FRAMES) {
            console.log(`hall: ${(performance.now() - began) / FRAMES}`);
            console.log("hall: the end");
        }
        count += 1;
        if (waiting.length > (gl ? AHEAD_IN_WEBGL : 2)) await waiting.shift();
    }
    await soon();
    frame(performance.now());
}

window.requestAnimationFrame = (frame) => {
    give(frame);
    return 1;
};

/** For a look at what an engine drew: the picture that it wants to save. */
const makeAddress = URL.createObjectURL;
URL.createObjectURL = (what) => {
    window.picture = what;
    return makeAddress(what);
};

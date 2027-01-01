// Writes down what the player does until the game asks for it, and hands on what only a page can do for them:
// sound, the clipboard, files and storage. What each thing means is decided in Blood, see news.blood.

/** Kinds of news. Each has five numbers: its kind, and what belongs to it. */
const KEY_DOWN = 1;
const KEY_UP = 2;
const BUTTON_DOWN = 3;
const BUTTON_UP = 4;
const MOUSE_WENT = 5;
const WHEEL_TURNED = 6;
const FINGER_THERE = 7;
const FINGER_GONE = 8;
const WRITTEN = 9;
const COMPOSED = 10;
const DROPPED = 11;
const CHOSEN = 12;
const ANSWERED = 13;

/** Keys that stay with the browser while Control or Command is held, such as for copying or a new tab. */
const OF_BROWSER = new Set(["KeyC", "KeyV", "KeyX", "KeyR", "KeyT", "KeyN", "KeyW", "KeyL", "KeyQ", "KeyI", "KeyJ"]);
const ALWAYS_OF_BROWSER = new Set(["F5", "F11", "F12"]);
/** A larger file would stop the page for seconds. */
const LARGEST_FILE = 2 ** 29;

const letters = new TextEncoder();
const canvas = document.getElementById("game");
/** A game that is a part of a page with words of its own, see README.md of `rubra.web`. */
const isEmbedded = canvas.dataset.embed !== undefined;
/** A finger or a mouse that goes further than this many points did not tap. */
const TAP_WITHIN = 10;
const field = document.getElementById("letters");

export const files = new Map();

/** How many files the player has brought, so that no two get the same name. */
let brought = 0;

let news = [];
let texts = [];
/** What the game was given for this frame. */
let givenNews = [];
let givenTexts = [];

let pointer = { isHeld: false, isRaw: false };
let isWriting = false;
/** What was pasted since the last frame, and in it. Later the clipboard may have something else. */
let pasted;
let givenPasted;
let lastEscape = -1000;

function tell(kind, ...numbers) {
    while (numbers.length < 4) numbers.push(0);
    news.push(kind, ...numbers);
}

function tellText(kind, text) {
    tell(kind, texts.length);
    texts.push(text);
}

/** Closes what happened so far. The game takes it in this frame, and anything later in the next one. */
export function gather() {
    [givenNews, givenTexts, news, texts] = [news, texts, [], []];
    [givenPasted, pasted] = [pasted, undefined];
    return givenNews.length / 5;
}

function give(text) {
    givenTexts.push(text);
    return givenTexts.length - 1;
}

function pressKey(event) {
    wake();
    // Letters that are still put together come as such.
    if (event.isComposing || event.keyCode === 229) return;
    if (event.code === "Escape") lastEscape = event.timeStamp;
    tellText(KEY_DOWN, event.code);
    const isWithBrowser = (event.ctrlKey || event.metaKey) && OF_BROWSER.has(event.code);
    if (isWithBrowser || ALWAYS_OF_BROWSER.has(event.code)) return;
    // What is not prevented becomes a letter in the field.
    if (!isWriting || event.code === "Tab") event.preventDefault();
}

function placeOf(event) {
    const { left, top } = canvas.getBoundingClientRect();
    return [event.clientX - left, event.clientY - top];
}

function press(event) {
    wake();
    if (!isWriting) canvas.focus();
    if (event.pointerType === "touch") {
        // Else the browser would tell of the finger once more, as a mouse.
        event.preventDefault();
        return tell(FINGER_THERE, event.pointerId, ...placeOf(event));
    }
    if (pointer.isHeld && document.pointerLockElement !== canvas) holdPointer();
    // Only the first button of a mouse comes as this, so `mousedown` tells of all of them.
}

function move(event) {
    if (event.pointerType === "touch") tell(FINGER_THERE, event.pointerId, ...placeOf(event));
    else tell(MOUSE_WENT, event.movementX, event.movementY, ...placeOf(event));
}

function lift(event) {
    wake();
    if (event.pointerType === "touch") tell(FINGER_GONE, event.pointerId);
}

function button(kind) {
    return (event) => {
        event.preventDefault();
        tell(kind, event.button, 0, ...placeOf(event));
    };
}

function turnWheel(event) {
    event.preventDefault();
    tell(WHEEL_TURNED, event.deltaX, event.deltaY, event.deltaMode, canvas.clientHeight);
}

async function holdPointer() {
    try {
        await canvas.requestPointerLock?.(pointer.isRaw ? { unadjustedMovement: true } : undefined);
    } catch (why) {
        // Not every system tells the raw way of a mouse. Without a click before it a browser refuses as well, and
        // the next click asks again.
        // Without the raw way there is nothing left to try, so a second refusal stays one.
        if (why.name !== "NotSupportedError" || !pointer.isRaw) return;
        pointer.isRaw = false;
        holdPointer();
    }
}

/** Escape lets the pointer go, and the game is not told of that key. It wants to know, such as for a pause. */
function pointerChanged() {
    if (document.pointerLockElement === canvas || !pointer.isHeld || !document.hasFocus()) return;
    if (performance.now() - lastEscape < 100) return;
    tellText(KEY_DOWN, "Escape");
    tellText(KEY_UP, "Escape");
}

function takeLetters() {
    if (field.value) tellText(WRITTEN, field.value);
    field.value = "";
}

/** Keeps what the player brought, under a name that no file of the game can have. */
async function bring(kind, list) {
    for (const file of list) {
        const path = `:${brought++}/${file.name.replaceAll("/", "_")}`;
        if (file.size > LARGEST_FILE) console.warn(`${file.name} is larger than 512 MB, so it is left out.`);
        else {
            try {
                files.set(path, new Uint8Array(await file.arrayBuffer()));
                tellText(kind, path);
            } catch (why) {
                console.warn(`${file.name} cannot be read: ${why.message}`);
            }
        }
    }
}

function listen(target, names, what, options) {
    for (const name of names.split(" ")) target.addEventListener(name, what, options);
}

/** The keys and the wheel stay with the page, and so does a finger that scrolls it. The game hears of a tap
    or a click as of a short one of the left button, and of the keys that the page sends it. */
function listenInPage() {
    let down;
    listen(canvas, "pointerdown", (event) => {
        if (event.isPrimary && event.button === 0) down = event;
    });
    listen(canvas, "pointercancel", () => (down = undefined));
    listen(canvas, "pointerup", (event) => {
        if (down?.pointerId !== event.pointerId) return;
        const far = Math.hypot(event.clientX - down.clientX, event.clientY - down.clientY);
        down = undefined;
        if (far > TAP_WITHIN) return;
        const place = placeOf(event);
        tell(MOUSE_WENT, 0, 0, ...place);
        tell(BUTTON_DOWN, 0, 0, ...place);
        tell(BUTTON_UP, 0, 0, ...place);
    });
    listen(canvas, "rubra-key", (event) => {
        tellText(KEY_DOWN, event.detail);
        tellText(KEY_UP, event.detail);
    });
}

/** A game that has the page to itself takes everything that the player does. */
function listenToAll() {
    listen(window, "keydown", pressKey);
    listen(window, "keyup", (event) => tellText(KEY_UP, event.code));
    listen(canvas, "pointerdown", press);
    listen(window, "pointermove", move);
    listen(window, "pointerup pointercancel", lift);
    listen(canvas, "mousedown", button(BUTTON_DOWN));
    listen(window, "mouseup", button(BUTTON_UP));
    listen(canvas, "wheel", turnWheel, { passive: false });
    listen(window, "contextmenu", (event) => event.preventDefault());
    listen(document, "pointerlockchange", pointerChanged);
    listen(field, "input", (event) => event.isComposing || takeLetters());
    listen(field, "compositionupdate", (event) => tellText(COMPOSED, event.data));
    listen(field, "compositionend", () => (tellText(COMPOSED, ""), takeLetters()));
    listen(window, "paste", (event) => {
        event.preventDefault();
        pasted = event.clipboardData.getData("text/plain");
    });
    listen(window, "dragover", (event) => event.preventDefault());
    listen(window, "drop", (event) => {
        event.preventDefault();
        bring(DROPPED, event.dataTransfer.files);
    });
}

if (isEmbedded) listenInPage();
else listenToAll();

/** Sound. Browsers let a page play only after the player did something. */
let sound;
let rate = 48000;
let heardUntil = 0;

function wake() {
    if (typeof AudioContext === "undefined") return;
    sound ??= new AudioContext({ sampleRate: rate, latencyHint: "interactive" });
    if (sound.state !== "running") sound.resume().catch(() => {});
}

/** Pieces are played one right behind the other, on the thread that the browser has for sound. */
function playSound(samples) {
    const count = samples.length / 2;
    const piece = sound.createBuffer(2, count, rate);
    const sides = [piece.getChannelData(0), piece.getChannelData(1)];
    for (let i = 0; i < count; i++) {
        sides[0][i] = samples[i * 2];
        sides[1][i] = samples[i * 2 + 1];
    }
    const source = sound.createBufferSource();
    source.buffer = piece;
    source.connect(sound.destination);
    heardUntil = Math.max(heardUntil, sound.currentTime);
    source.start(heardUntil);
    heardUntil += count / rate;
}

/** Storage: everything that was kept is read before the game begins. */
let storage;

const asked = (request) =>
    new Promise((done, failed) => {
        request.onsuccess = () => done(request.result);
        request.onerror = () => failed(request.error);
    });

export async function openStorage(name) {
    try {
        const opening = indexedDB.open(`rubra/${name}`, 1);
        opening.onupgradeneeded = () => opening.result.createObjectStore("kept");
        storage = await asked(opening);
        const kept = storage.transaction("kept").objectStore("kept");
        const [names, all] = await Promise.all([asked(kept.getAllKeys()), asked(kept.getAll())]);
        names.forEach((one, i) => files.set(`kept:${one}`, all[i]));
    } catch (why) {
        console.warn(`Nothing can be kept on this page: ${why.message}`);
    }
}

/** Changes what is kept, and waits until it really is. Says 0, 1 when there is no room, or 2. */
async function change(what) {
    if (!storage) return 2;
    try {
        const changing = storage.transaction("kept", "readwrite");
        what(changing.objectStore("kept"));
        await new Promise((done, failed) => {
            changing.oncomplete = done;
            changing.onabort = () => failed(changing.error);
        });
        return 0;
    } catch (why) {
        console.warn(`Not kept: ${why?.message}`);
        return why?.name === "QuotaExceededError" ? 1 : 2;
    }
}

/** What the game can call. `bytes` and `text` read its memory. */
export function calls(memory, bytes, text) {
    const pads = () => [...(navigator.getGamepads?.() ?? [])].filter((pad) => pad?.mapping === "standard").slice(0, 4);
    const waits = (what) => new WebAssembly.Suspending(what);
    return {
        rubra_news: (at, count) => new Float64Array(memory().buffer, at >>> 0, count).set(givenNews),
        rubra_text_size: (number) => letters.encode(givenTexts[number]).length,
        rubra_text: (number, at, count) => bytes(at, count).set(letters.encode(givenTexts[number])),
        rubra_pads(at, count) {
            const into = new Float64Array(memory().buffer, at >>> 0, count);
            // A browser may give other objects each time it is asked, so it is asked once.
            pads().forEach((pad, i) => {
                const down = pad.buttons.reduce((sum, one, i) => sum + (one.pressed ? 2 ** i : 0), 0);
                const [left, right] = [pad.buttons[6]?.value ?? 0, pad.buttons[7]?.value ?? 0];
                into.set([1, down, ...pad.axes.slice(0, 4), left, right], i * 8);
            });
        },
        rubra_pad_name: (number) => give(pads()[number]?.id ?? "Gamepad"),
        rubra_rumble(number, strongMagnitude, weakMagnitude, seconds) {
            const how = { duration: seconds * 1000, strongMagnitude, weakMagnitude };
            pads()[number]?.vibrationActuator?.playEffect?.("dual-rumble", how).catch(() => {});
        },
        rubra_pointer(at, count, isHeld, isRaw) {
            canvas.style.cursor = text(at, count);
            pointer = { isHeld: isHeld === 1, isRaw: isRaw === 1 };
            if (pointer.isHeld) holdPointer();
            else if (document.pointerLockElement) document.exitPointerLock();
        },
        rubra_writing(yes, x, y) {
            isWriting = yes === 1;
            field.style.translate = `${x}px ${y}px`;
            if (isWriting) field.focus({ preventScroll: true });
            else canvas.focus();
            field.value = "";
        },
        rubra_sound_left(wanted) {
            rate = wanted;
            return sound?.state === "running" ? Math.max(0, heardUntil - sound.currentTime) : -1;
        },
        rubra_play_sound: (at, count) => playSound(new Float32Array(memory().buffer, at >>> 0, count)),
        rubra_paste: waits(async () => {
            const found = pasted ?? givenPasted ?? (await navigator.clipboard?.readText().catch(() => undefined));
            return found === undefined ? -1 : give(found);
        }),
        rubra_copy(at, count) {
            if (!navigator.clipboard) return 0;
            navigator.clipboard.writeText(text(at, count)).catch((why) => console.warn(`Not copied: ${why.message}`));
            return 1;
        },
        rubra_open_link(at, count) {
            if (navigator.userActivation && !navigator.userActivation.isActive) return 0;
            window.open(text(at, count), "_blank", "noopener,noreferrer");
            return 1;
        },
        rubra_ask_for_files(at, count, isMany) {
            if (navigator.userActivation && !navigator.userActivation.isActive) return 0;
            const chooser = document.createElement("input");
            Object.assign(chooser, { type: "file", accept: text(at, count), multiple: isMany === 1 });
            chooser.onchange = () => bring(CHOSEN, chooser.files).then(() => tell(ANSWERED));
            chooser.oncancel = () => tell(ANSWERED);
            chooser.click();
            return 1;
        },
        rubra_keep: waits(async (at, count, from, size) => {
            const [name, kept] = [text(at, count), bytes(from, size).slice()];
            const answer = await change((all) => all.put(kept, name));
            if (answer === 0) files.set(`kept:${name}`, kept);
            return answer;
        }),
        rubra_forget: waits(async (at, count) => {
            const name = text(at, count);
            const answer = await change((all) => all.delete(name));
            if (answer === 0) files.delete(`kept:${name}`);
            return answer;
        }),
    };
}

// The tower of the first page: when it begins, and what its buttons do. The game itself is tower/rubra.js.
const scene = document.querySelector(".scene");
const canvas = document.getElementById("game");
const [push, again, stop] = [".push", ".again", ".stop"].map((name) => scene.querySelector(name));
const count = scene.querySelector(".count");
let isBegun = false;
let isStopped = false;

const send = (name, detail) => canvas.dispatchEvent(new CustomEvent(name, { detail }));

function rest(yes) {
    isStopped = yes;
    stop.textContent = yes ? "Start" : "Stop";
    send("rubra-stop", yes);
}

function fail() {
    scene.dataset.state = "failed";
    scene.querySelector(".failed").hidden = false;
    count.textContent = "";
    push.hidden = again.hidden = stop.hidden = true;
}

function begin() {
    isBegun = true;
    scene.dataset.state = "loading";
    rest(false);
    count.textContent = "Loading";
    const game = document.createElement("script");
    game.type = "module";
    game.src = "tower/rubra.js";
    game.onerror = fail;
    document.body.append(game);
}

canvas.addEventListener("rubra-title", (event) => {
    count.textContent = event.detail;
    push.hidden = again.hidden = false;
    // The title comes just before the first picture does.
    requestAnimationFrame(() => requestAnimationFrame(() => (scene.dataset.state = "running")));
});
canvas.addEventListener("rubra-failed", fail);

for (const [button, key] of [[push, "KeyP"], [again, "KeyR"]]) {
    button.onclick = () => {
        if (isStopped) rest(false);
        send("rubra-key", key);
    };
}
stop.onclick = () => (isBegun ? rest(!isStopped) : begin());
stop.hidden = false;

// It begins by itself only when the computer does not ask for less movement or less data, and after the words.
if (matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData) {
    stop.textContent = "Start";
} else if (document.readyState === "complete") begin();
else addEventListener("load", () => begin());

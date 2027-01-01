// The pyramid of the first page: when it begins, and what its buttons do. The game is pyramid/rubra.js.
const scene = document.querySelector(".scene");
const canvas = document.getElementById("game");
const [ball, again, stop] = [".throw", ".again", ".stop"].map((name) => scene.querySelector(name));
const count = scene.querySelector(".count");
const looks = scene.querySelector(".looks");
const standing = scene.querySelector(".stands b");
const hint = scene.querySelector(".try");
const said = document.getElementById("said");
let isBegun = false;
let isStopped = false;
/** Whether the click that began the scene still has a ball to throw. */
let isBallDue = false;
/** What the game said last, and when it will be told to a screen reader. */
let told;
let telling;
hint.hidden = false;

const send = (name, detail) => canvas.dispatchEvent(new CustomEvent(name, { detail }));

function rest(yes) {
    isStopped = yes;
    stop.textContent = yes ? "start" : "stop";
    send("rubra-stop", yes);
}

function fail(why) {
    scene.dataset.state = "failed";
    if (why?.detail) scene.querySelector(".failed").title = why.detail;
    scene.querySelector(".failed").hidden = false;
    count.textContent = "";
    ball.hidden = again.hidden = stop.hidden = looks.hidden = hint.hidden = true;
}

function begin() {
    isBegun = true;
    scene.dataset.state = "loading";
    rest(false);
    count.textContent = "loading";
    const game = document.createElement("script");
    game.type = "module";
    game.src = "pyramid/rubra.js";
    game.onerror = fail;
    document.body.append(game);
}

canvas.addEventListener("rubra-title", (event) => {
    const left = parseInt(event.detail);
    // Before its first frame, and while it rests out of sight, the game has only its name.
    if (Number.isNaN(left)) return;
    count.textContent = event.detail;
    standing.textContent = left;
    scene.classList.toggle("is-fallen", left < Number(scene.dataset.boxes));
    ball.hidden = again.hidden = looks.hidden = false;
    // Said once it has held for a second, as boxes fall one after the other. The first count is no news.
    clearTimeout(telling);
    if (told !== undefined) telling = setTimeout(() => (said.textContent = event.detail), 1000);
    told = event.detail;
});
canvas.addEventListener("rubra-drawn", () => {
    scene.dataset.state = "running";
    if (isBallDue) send("rubra-key", "KeyB");
    isBallDue = false;
});
// Where the scene waits to be started, the first click on it starts it and throws.
canvas.addEventListener("click", () => {
    if (isBegun) return;
    isBallDue = true;
    stop.click();
});
canvas.addEventListener("rubra-failed", fail);

for (const [button, key] of [[ball, "KeyB"], [again, "KeyR"]]) {
    button.onclick = () => {
        if (isStopped) rest(false);
        send("rubra-key", key);
    };
}
stop.onclick = () => {
    if (!isBegun || isStopped) document.dispatchEvent(new CustomEvent("scene-playing"));
    if (isBegun) rest(!isStopped);
    else begin();
};
// Only one scene runs at a time: a game that is played puts the pyramid to rest.
document.addEventListener("rubra-playing", () => {
    if (!isBegun || isStopped) return;
    rest(true);
    count.textContent += ", at rest";
});
stop.hidden = false;

// In halftone, or with its colours: two tabs, which arrows go between.
const ways = [...looks.children];
const look = (chosen) => {
    for (const way of ways) {
        way.ariaSelected = way === chosen;
        way.tabIndex = way === chosen ? 0 : -1;
    }
    send("rubra-key", chosen.dataset.key);
};
for (const way of ways) way.onclick = () => look(way);
looks.onkeydown = (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const other = ways[(ways.indexOf(event.target) + 1) % ways.length];
    look(other);
    other.focus();
};

// It begins by itself only when the computer does not ask for less movement or less data, and after the words.
if (matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData) {
    stop.textContent = "start";
} else if (document.readyState === "complete") begin();
else addEventListener("load", () => begin());

// A game to play: "play" puts it into its box, in a frame of its own, which then has the keys. Only one game
// runs at a time, and what was put to rest says so.
const players = [...document.querySelectorAll(".player")].map((player) => {
    const play = player.querySelector(".play");
    const below = player.nextElementSibling;
    const [end, leave] = [below.querySelector(".end"), below.querySelector(".leave")];
    const rests = player.querySelector(".rests");
    const before = [...player.childNodes];
    const said = document.getElementById("said");
    const note = document.createElement("span");
    note.className = "waits";
    play.hidden = false;

    const tell = (words) => (said.textContent = note.textContent = words);

    const stop = () => {
        if (!player.classList.contains("is-loading") && !player.querySelector("iframe")) return;
        player.classList.remove("is-loading");
        player.replaceChildren(...before);
        said.textContent = "";
        end.hidden = true;
        if (leave) leave.hidden = true;
        if (rests) rests.hidden = false;
    };

    // A scene of the tour is reached by the key for the next one, once for each frame or two.
    const press = (game, times) => {
        if (!times) return;
        for (const type of ["keydown", "keyup"]) {
            const event = new KeyboardEvent(type, { code: "KeyN", key: "n" });
            setTimeout(() => game.dispatchEvent(event), type === "keyup" ? 60 : 0);
        }
        setTimeout(() => press(game, times - 1), 150);
    };

    // The picture stays, with words over it, until the game has drawn its first one.
    const shown = (frame) => {
        if (!frame.classList.contains("coming")) return;
        frame.classList.remove("coming");
        player.classList.remove("is-loading");
        for (const one of [...before, note]) one.remove();
        said.textContent = "";
        press(frame.contentWindow, Number(player.dataset.keys || 0));
    };

    const failed = (frame, why) => {
        frame.remove();
        tell(`${player.dataset.title} did not start. ${why} Press "stop the game", and try again.`);
    };

    // The game says on its canvas that it has drawn, or why it cannot.
    const watch = (frame) => {
        const canvas = frame.contentWindow.document.getElementById("game");
        if (!canvas) return failed(frame, "It did not come.");
        const check = () => {
            if ("drawn" in canvas.dataset) shown(frame);
            else if (canvas.dataset.failed) failed(frame, canvas.dataset.failed);
        };
        for (const name of ["rubra-drawn", "rubra-failed"]) canvas.addEventListener(name, check);
        check();
    };

    play.onclick = () => {
        document.dispatchEvent(new CustomEvent("rubra-playing"));
        const frame = document.createElement("iframe");
        frame.title = `${player.dataset.title}. Shift and Escape give the keys back.`;
        frame.allow = "fullscreen; gamepad; clipboard-write";
        frame.className = "coming";
        frame.width = 874;
        frame.height = 546;
        frame.src = player.dataset.play;
        frame.onload = () => {
            const game = frame.contentWindow;
            // A browser does not match `:focus` on a frame whose page has the keys, so the frame is told.
            for (const name of ["focus", "blur"]) {
                game.addEventListener(name, () => frame.classList.toggle("has-keys", name === "focus"));
            }
            frame.focus();
            const onKey = (event) => {
                if (event.code !== "Escape" || !event.shiftKey) return;
                event.preventDefault();
                event.stopImmediatePropagation();
                end.focus();
            };
            // Before the game hears of it, as it keeps every key.
            game.addEventListener("keydown", onKey, true);
            watch(frame);
        };
        player.classList.add("is-loading");
        tell(`loading ${player.dataset.title}…`);
        player.append(frame, note);
        end.hidden = false;
        if (leave) leave.hidden = false;
    };

    end.onclick = () => {
        stop();
        if (rests) rests.hidden = true;
        play.focus();
    };
    return { player, stop };
});

for (const name of ["rubra-playing", "scene-playing"]) {
    document.addEventListener(name, () => players.forEach((one) => one.stop()));
}
// A game in a tab that is left does not go on behind it.
for (const box of document.querySelectorAll("[data-tabs]")) {
    box.addEventListener("chosen", () => players.forEach((one) => one.player.closest("[hidden]") && one.stop()));
}

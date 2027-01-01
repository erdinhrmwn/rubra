// A game to play: "play" puts it into its box, in a frame of its own, which then has the keys. Only one game
// runs at a time, and what was put to rest says so.
const players = [...document.querySelectorAll(".player")].map((player) => {
    const play = player.querySelector(".play");
    const below = player.nextElementSibling;
    const [end, leave] = [below.querySelector(".end"), below.querySelector(".leave")];
    const rests = player.querySelector(".rests");
    const before = [...player.childNodes];
    play.hidden = false;
    const said = document.createElement("span");
    said.className = "waits";
    said.setAttribute("role", "status");

    const stop = () => {
        if (!player.querySelector("iframe")) return;
        player.replaceChildren(...before);
        said.remove();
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

    play.onclick = () => {
        document.dispatchEvent(new CustomEvent("rubra-playing"));
        const frame = document.createElement("iframe");
        frame.title = player.dataset.title;
        frame.allow = "fullscreen; gamepad; clipboard-write";
        frame.width = 874;
        frame.height = 546;
        frame.src = player.dataset.play;
        frame.onload = () => {
            frame.focus();
            const game = frame.contentWindow;
            const onKey = (event) => {
                if (event.code !== "Escape" || !event.shiftKey) return;
                event.preventDefault();
                event.stopImmediatePropagation();
                end.focus();
            };
            // Before the game hears of it, as it keeps every key.
            game.addEventListener("keydown", onKey, true);
            // The game itself says in its page how far it is, and what went wrong.
            const wait = () => {
                const note = game.document.getElementById("note");
                if (!note) said.textContent = "the game did not come. stop it and play it again.";
                else if (note.textContent === "") {
                    said.remove();
                    press(game, Number(player.dataset.keys || 0));
                } else if (frame.isConnected) setTimeout(wait, 200);
            };
            setTimeout(wait, 1000);
        };
        said.textContent = "loading the game";
        player.replaceChildren(frame, said);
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

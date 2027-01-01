// A demo: "Play" puts the game into the page, in a frame of its own, which then has the keys.
const player = document.querySelector(".player");
const play = player.querySelector(".play");
const end = document.querySelector(".end");
const before = [...player.childNodes];
play.hidden = false;

play.onclick = () => {
    const frame = document.createElement("iframe");
    frame.title = player.dataset.title;
    frame.allow = "fullscreen; gamepad; clipboard-write";
    frame.src = "play/index.html";
    frame.onload = () => {
        frame.focus();
        const leave = (event) => {
            if (event.code !== "Escape" || !event.shiftKey) return;
            event.preventDefault();
            event.stopImmediatePropagation();
            end.focus();
        };
        // Before the game hears of it, as it keeps every key.
        frame.contentWindow.addEventListener("keydown", leave, true);
    };
    player.replaceChildren(frame);
    end.hidden = false;
};

end.onclick = () => {
    player.replaceChildren(...before);
    end.hidden = true;
    play.focus();
};

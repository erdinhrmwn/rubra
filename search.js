// The search of every page: one list of pages, headings and functions, loaded when the field is first used.
const box = document.querySelector(".search");
const seek = document.querySelector(".seek");
if (box && seek) {
    const root = document.body.dataset.root;
    const field = box.querySelector("input");
    const list = box.querySelector("ul");
    let entries;
    let at = -1;
    const said = document.getElementById("said");
    const none = box.querySelector(".none");
    seek.hidden = false;
    if (navigator.platform.startsWith("Mac")) seek.querySelector("kbd").textContent = "⌘ K";

    const open = (yes) => {
        box.hidden = !yes;
        seek.setAttribute("aria-expanded", yes);
        if (yes) field.focus();
        else show(false);
    };

    const show = (yes) => {
        list.hidden = !yes;
        field.setAttribute("aria-expanded", yes);
        if (!yes) field.removeAttribute("aria-activedescendant");
    };

    const mark = (next) => {
        const found = list.querySelectorAll("[role=option]");
        if (!found.length) return;
        found[at]?.setAttribute("aria-selected", false);
        at = (next + found.length) % found.length;
        found[at].setAttribute("aria-selected", true);
        found[at].scrollIntoView({ block: "nearest" });
        field.setAttribute("aria-activedescendant", found[at].id);
    };

    // The one status of the page says it, and the box shows it, outside of the list.
    const say = (words, isNothing) => {
        none.querySelector("em").hidden = !isNothing;
        said.textContent = words;
        none.querySelector("span").textContent = words;
        none.hidden = false;
        list.textContent = "";
        show(false);
    };

    // What stands between backticks is code.
    const written = (node, text) => {
        text.split("`").forEach((piece, i) => {
            node.append(i % 2 ? Object.assign(document.createElement("code"), { textContent: piece }) : piece);
        });
    };

    const search = () => {
        const asked = field.value.trim().toLowerCase();
        none.hidden = true;
        if (!asked || !entries) return show(false);
        const words = asked.split(/\s+/);
        const rank = ([title, , where]) => {
            const small = title.toLowerCase();
            const all = (small + " " + where).toLowerCase();
            if (!words.every((word) => all.includes(word))) return 9;
            // A function is also found by its name without that of its type.
            const name = small.split(".").pop();
            // A page is also exact by its name alone. A function that is, is as good as one that begins so.
            if (small === asked || (!where && name === asked)) return 0;
            return small.startsWith(asked) || name.startsWith(asked) ? 1 : small.includes(asked) ? 2 : 3;
        };
        const ranked = entries.map((entry) => [rank(entry), entry]).filter(([r]) => r < 9);
        // Where two match as well, the package that stands first in their table comes first.
        ranked.sort((a, b) => a[0] - b[0] || a[1][3] - b[1][3]);
        list.textContent = "";
        ranked.slice(0, 12).forEach(([, [title, address, where, , says]], i) => {
            const item = list.appendChild(document.createElement("li"));
            item.role = "option";
            item.id = "found-" + i;
            const link = item.appendChild(document.createElement("a"));
            link.href = root + address || "./";
            link.tabIndex = -1;
            written(link, title);
            written(link.appendChild(document.createElement("small")), where);
            if (says) written(link.appendChild(document.createElement("small")), says);
        });
        if (!ranked.length) return say(`nothing found for "${asked}".`, true);
        said.textContent = `${Math.min(ranked.length, 12)} found`;
        at = -1;
        show(true);
        mark(0);
    };

    seek.onclick = () => open(box.hidden);
    field.onfocus = async () => {
        if (entries) return search();
        say("loading the list");
        try {
            const answer = await fetch(root + "search.json");
            entries = await answer.json();
            show(false);
            search();
        } catch {
            say("the list did not come. load the page again.");
        }
    };
    field.oninput = search;
    field.onkeydown = (event) => {
        const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
        if (step) mark(at + step);
        else if (event.key === "Enter") list.querySelector("[aria-selected=true] a")?.click();
        else if (event.key !== "Escape") return;
        else if (list.hidden) open(false), seek.focus();
        else show(false);
        event.preventDefault();
    };
    // Leaving it, by Tab or by a press beside it, closes it.
    box.addEventListener("focusout", ({ relatedTarget: to }) => box.contains(to) || to === seek || open(false));
    document.addEventListener("pointerdown", ({ target }) => {
        if (!box.hidden && !box.contains(target) && !seek.contains(target)) open(false);
    });
    // A press must not take the focus from the field before the link is followed.
    list.onmousedown = (event) => event.preventDefault();
    list.onclick = () => show(false);
    // Control or Command with K everywhere. A key alone only while nothing on the page has the focus.
    document.addEventListener("keydown", (event) => {
        const isChord = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";
        const isFree = [document.body, document.getElementById("content")].includes(document.activeElement);
        const isAlone = event.key === "/" && !event.ctrlKey && !event.metaKey && isFree;
        if (!isChord && !isAlone) return;
        event.preventDefault();
        open(true);
    });
}

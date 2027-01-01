// Every page copies code and searches.
for (const button of document.querySelectorAll(".code button")) {
    if (!navigator.clipboard) break;
    button.hidden = false;
    const word = button.textContent;
    button.onclick = async () => {
        await navigator.clipboard.writeText(button.previousElementSibling.textContent.trimEnd());
        button.textContent = "copied";
        setTimeout(() => (button.textContent = word), 2000);
    };
}

const box = document.querySelector(".search");
const seek = document.querySelector(".seek");
if (box && seek) {
    const root = document.body.dataset.root;
    const [field, list] = box.children;
    let entries;
    let at = -1;
    seek.hidden = false;

    const open = (yes) => {
        box.hidden = !yes;
        seek.setAttribute("aria-expanded", yes);
        if (yes) field.focus();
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

    const search = () => {
        const asked = field.value.trim().toLowerCase();
        if (!asked || !entries) return show(false);
        const words = asked.split(/\s+/);
        const rank = ([title, , where]) => {
            const small = title.toLowerCase();
            const all = (small + " " + where).toLowerCase();
            if (!words.every((word) => all.includes(word))) return 9;
            return small === asked ? 0 : small.startsWith(asked) ? 1 : small.includes(asked) ? 2 : 3;
        };
        const ranked = entries.map((entry) => [rank(entry), entry]).filter(([r]) => r < 9);
        ranked.sort((a, b) => a[0] - b[0]);
        list.textContent = "";
        ranked.slice(0, 12).forEach(([, [title, address, where]], i) => {
            const item = list.appendChild(document.createElement("li"));
            item.role = "option";
            item.id = "found-" + i;
            const link = item.appendChild(document.createElement("a"));
            link.href = root + address || "./";
            link.tabIndex = -1;
            link.textContent = title;
            link.appendChild(document.createElement("small")).textContent = where;
        });
        if (!ranked.length) {
            const none = list.appendChild(document.createElement("li"));
            none.className = "none";
            none.textContent = "nothing found";
        }
        at = -1;
        show(true);
        mark(0);
    };

    seek.onclick = () => open(box.hidden);
    field.onfocus = async () => {
        if (entries) return search();
        const answer = await fetch(root + "search.json");
        entries = await answer.json();
        search();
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
    box.onfocusout = ({ relatedTarget: to }) => box.contains(to) || to === seek || open(false);
    // A press must not take the focus from the field before the link is followed.
    list.onmousedown = (event) => event.preventDefault();
    list.onclick = () => show(false);
    document.addEventListener("keydown", (event) => {
        if (event.key !== "/" || event.target.closest("input, textarea")) return;
        event.preventDefault();
        open(true);
    });
}

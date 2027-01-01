// The two things that a page does with a script: copy a piece of code, and search.
for (const button of document.querySelectorAll(".code button")) {
    if (!navigator.clipboard) break;
    button.hidden = false;
    button.onclick = async () => {
        await navigator.clipboard.writeText(button.previousElementSibling.textContent);
        button.textContent = "Copied";
        setTimeout(() => (button.textContent = "Copy"), 2000);
    };
}

const box = document.querySelector(".search");
if (box) {
    const root = document.body.dataset.root;
    const [field, list] = box.children;
    let entries;
    let at = -1;
    box.hidden = false;

    const show = (open) => {
        list.hidden = !open;
        field.setAttribute("aria-expanded", open);
        if (!open) field.removeAttribute("aria-activedescendant");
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
            none.textContent = "Nothing found";
        }
        at = -1;
        show(true);
        mark(0);
    };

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
        else if (list.hidden) field.blur();
        else show(false);
        event.preventDefault();
    };
    box.onfocusout = (event) => box.contains(event.relatedTarget) || show(false);
    // A press on a result must not take the focus from the field before the link is followed.
    list.onmousedown = (event) => event.preventDefault();
    list.onclick = () => show(false);
    document.addEventListener("keydown", (event) => {
        if (event.key !== "/" || event.target.closest("input, textarea")) return;
        event.preventDefault();
        field.focus();
    });
}

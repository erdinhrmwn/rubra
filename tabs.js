// Tabs: without a script all that they hold stands below each other, each with its name. With one there is a
// row of tabs, and arrows go from one to the next.
for (const box of document.querySelectorAll("[data-tabs]")) {
    const panels = [...box.querySelectorAll(":scope > [data-tab]")];
    const list = document.createElement("div");
    list.role = "tablist";
    list.ariaLabel = box.dataset.tabs;

    const choose = (number) => {
        [...list.children].forEach((tab, i) => {
            tab.ariaSelected = i === number;
            tab.tabIndex = i === number ? 0 : -1;
            panels[i].hidden = i !== number;
        });
        box.dispatchEvent(new CustomEvent("chosen", { detail: panels[number] }));
    };

    panels.forEach((panel, i) => {
        const tab = list.appendChild(document.createElement("button"));
        tab.type = "button";
        tab.role = "tab";
        tab.textContent = panel.dataset.tab;
        tab.id = panel.id + "-tab";
        tab.setAttribute("aria-controls", panel.id);
        panel.role = "tabpanel";
        panel.setAttribute("aria-labelledby", tab.id);
        panel.querySelector(".tab-name")?.remove();
        tab.onclick = () => choose(i);
    });

    list.onkeydown = (event) => {
        const at = [...list.children].indexOf(event.target);
        const count = panels.length;
        const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: count - 1 }[event.key];
        if (to === undefined) return;
        event.preventDefault();
        choose((to + count) % count);
        list.children[(to + count) % count].focus();
    };

    box.prepend(list);
    choose(0);
}

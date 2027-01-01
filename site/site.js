// Every page copies code. Its search is search.js.
for (const button of document.querySelectorAll(".code button")) {
    if (!navigator.clipboard) break;
    button.hidden = false;
    const word = button.textContent;
    button.onclick = async () => {
        await navigator.clipboard.writeText(button.previousElementSibling.textContent.trimEnd());
        button.textContent = "copied";
        document.getElementById("said").textContent = "copied";
        setTimeout(() => (button.textContent = word), 2000);
    };
}

// Which heading of the page is read is red in the list beside it.
const listed = [...document.querySelectorAll(".toc a")];
if (listed.length) {
    const headings = listed.map((link) => document.getElementById(link.hash.slice(1)));
    const mark = () => {
        let at = 0;
        headings.forEach((heading, i) => heading.getBoundingClientRect().top < 120 && (at = i));
        listed.forEach((link, i) => (i === at ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current")));
    };
    addEventListener("scroll", mark, { passive: true });
    mark();
}

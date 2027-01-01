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

// On a phone the search stands first in the corner, where it is always seen, and on a desk before the last link.
const nav = document.querySelector(".top nav");
const seeker = nav?.querySelector(".seek");
if (seeker) {
    const narrow = matchMedia("(max-width: 600px)");
    const place = () => (narrow.matches ? nav.prepend(seeker) : nav.insertBefore(seeker, nav.lastElementChild));
    narrow.addEventListener("change", place);
    place();
}

// What goes on to the right, such as that row or a long line of code, says so with a fade.
for (const box of document.querySelectorAll(".top nav, pre")) {
    const look = () => box.classList.toggle("has-more", box.scrollWidth - box.clientWidth - box.scrollLeft > 1);
    new ResizeObserver(look).observe(box);
    box.addEventListener("scroll", look, { passive: true });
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

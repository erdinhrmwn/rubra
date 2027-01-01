// Every page copies code. Its search is search.js.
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

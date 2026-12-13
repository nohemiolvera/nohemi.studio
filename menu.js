// Mobile menu: the button in the header opens a full-screen panel with the email link, Instagram and the
// language switch. Escape or the button closes it; the page underneath doesn't scroll while it's open.
const toggle = document.querySelector(".menu-toggle");
const menu = document.getElementById("menu");

if (toggle && menu) {
	const setOpen = (open) => {
		toggle.setAttribute("aria-expanded", open);
		menu.classList.toggle("is-open", open);
		document.body.classList.toggle("menu-open", open);
	};

	toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));

	addEventListener("keydown", (event) => {
		if (event.key === "Escape" && menu.classList.contains("is-open")) {
			setOpen(false);
			toggle.focus();
		}
	});

	// Back on a wide screen the panel has no button to close it, so it closes itself.
	matchMedia("(min-width: 601px)").addEventListener("change", (event) => {
		if (event.matches) setOpen(false);
	});
}

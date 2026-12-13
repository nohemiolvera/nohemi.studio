// "View projects" scrolls the first project into the middle of the window, below the sticky header, rather
// than to the top of its section where the title ends up just under the nav. A project taller than the space
// lines up a little below the header instead.
const link = document.querySelector('.intro-text a[href="#work"]');
const first = document.querySelector("#work .project");

if (link && first) {
	link.addEventListener("click", (event) => {
		event.preventDefault();
		const header = document.querySelector(".site-header").offsetHeight;
		const top = first.querySelector(".project-head").getBoundingClientRect().top + scrollY;
		const bottom = first.querySelector(".strip").getBoundingClientRect().bottom + scrollY;
		const room = innerHeight - header;
		const offset = header + Math.max(24, (room - (bottom - top)) / 2);
		scrollTo({ top: top - offset });
		history.pushState(null, "", "#work");
	});
}

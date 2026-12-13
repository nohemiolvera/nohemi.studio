// The page background fades to each project's colour while that project fills the middle of the window, and
// back to the paper colour everywhere else. Sections ask for a colour with data-backdrop and, on the darker
// colours, for light text with data-backdrop-ink.
const screens = [...document.querySelectorAll("[data-backdrop]")];

if (screens.length) {
	const root = document.documentElement;
	const showing = new Set();

	const paint = () => {
		// If two sections straddle the middle, the lower one wins, so the colour changes as soon as it arrives.
		const current = screens.filter((s) => showing.has(s)).pop();
		if (current) {
			root.style.setProperty("--backdrop", current.dataset.backdrop);
			if (current.dataset.backdropInk) root.style.setProperty("--backdrop-ink", current.dataset.backdropInk);
			else root.style.removeProperty("--backdrop-ink");
		} else {
			root.style.removeProperty("--backdrop");
			root.style.removeProperty("--backdrop-ink");
		}
	};

	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (entry.isIntersecting) showing.add(entry.target);
				else showing.delete(entry.target);
			}
			paint();
		},
		{ rootMargin: "-45% 0px -45% 0px" }
	);
	screens.forEach((s) => observer.observe(s));
}

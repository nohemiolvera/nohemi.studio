(() => {
	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

	const root = document.documentElement;
	root.classList.add("motion");

	// Each layer moves by (distance from viewport center) × speed, measured on
	// its untransformed parent so the transform never feeds back into itself.
	const layers = [...document.querySelectorAll("[data-speed]")].map((el) => ({
		el,
		anchor: el.parentElement,
		speed: parseFloat(el.dataset.speed),
	}));

	let ticking = false;

	function update() {
		ticking = false;
		const vh = window.innerHeight;
		const center = vh / 2;
		const scale = window.innerWidth < 800 ? 0.5 : 1;

		for (const { el, anchor, speed } of layers) {
			const r = anchor.getBoundingClientRect();
			if (r.bottom < -vh || r.top > vh * 2) continue;
			const offset = (r.top + r.height / 2 - center) * speed * scale;
			el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
		}
	}

	function requestUpdate() {
		if (ticking) return;
		ticking = true;
		requestAnimationFrame(update);
	}

	window.addEventListener("scroll", requestUpdate, { passive: true });
	window.addEventListener("resize", requestUpdate);
	update();

	const revealer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				entry.target.classList.add("is-visible");
				revealer.unobserve(entry.target);
			}
		},
		{ rootMargin: "0px 0px -12% 0px" }
	);

	document.querySelectorAll("[data-reveal]").forEach((group) => {
		[...group.children].forEach((child, i) => {
			child.classList.add("reveal");
			child.style.transitionDelay = `${i * 90}ms`;
			revealer.observe(child);
		});
	});

	// Single elements that fade in on their own rather than as a group.
	document.querySelectorAll("[data-reveal-self]").forEach((el) => {
		el.classList.add("reveal");
		revealer.observe(el);
	});
})();

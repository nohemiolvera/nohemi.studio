// Videos marked data-autoplay download and play only while they're near the window, and pause once they
// leave, so a visit doesn't fetch every clip on the page up front. Until then each shows its poster.
// Runs before strips.js, so the copies a strip makes of a video are never picked up here.
const clips = document.querySelectorAll("video[data-autoplay]");

if (clips.length) {
	const watcher = new IntersectionObserver(
		(entries) => {
			for (const { target, isIntersecting } of entries) {
				if (isIntersecting) target.play().catch(() => {});
				else target.pause();
			}
		},
		{ rootMargin: "200px 0px" }
	);
	clips.forEach((clip) => watcher.observe(clip));
}

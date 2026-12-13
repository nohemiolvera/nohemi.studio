// Project strips drift to the left on their own and loop forever. Photos are moved with transforms, and a
// photo that leaves on the left is moved to the end of the line. Strips with too few photos to fill the
// window repeat them. Drag or swipe a strip to move it, with a little momentum on release; vertical swipes
// still scroll the page.
//
// A strip waits on its first photo for a moment after it comes into view, pauses while hovered, and stops
// drifting for good once someone drags it or uses the arrow keys, so they can look at their own pace. Each
// drifting strip has a pause button. Phones and reduced motion get no drift at all; swiping still works.
const SPEED = 22; // px per second
const HOLD = 1500; // ms on the first photo before drifting
const still = matchMedia("(prefers-reduced-motion: reduce), (max-width: 600px)").matches;
const spanish = document.documentElement.lang === "es";
const LABELS = spanish ? { pause: "Pausa", play: "Reproducir" } : { pause: "Pause", play: "Play" };

document.querySelectorAll(".strip").forEach((track, index) => {
	const originals = [...track.children];
	if (!originals.length) return;
	track.classList.add("is-belt");
	const speed = SPEED * (1 + (index % 3) * 0.12); // slightly different speeds, so strips don't move in lockstep

	let tiles = [...originals];
	const fill = () => {
		const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
		const span = () => tiles.reduce((sum, tile) => sum + tile.offsetWidth + gap, 0);
		const longest = Math.max(...originals.map((tile) => tile.offsetWidth));
		while (span() < window.innerWidth + longest * 2) {
			for (const tile of originals) {
				const copy = tile.cloneNode(true);
				copy.alt = "";
				copy.setAttribute("aria-hidden", "true");
				copy.loading = "eager";
				// Copies of a video show its poster instead of playing, so only one copy decodes.
				const video = copy.querySelector("video");
				if (video) {
					video.removeAttribute("autoplay");
					video.preload = "none";
				}
				track.append(copy);
				tiles.push(copy);
			}
		}
	};

	// Layout, measured with the photos in their resting places.
	let base = [], widths = [], loop = 0, edge = 0;
	const measure = () => {
		tiles.forEach((tile) => { tile.style.transform = ""; });
		fill();
		const first = tiles[0].offsetLeft;
		base = tiles.map((tile) => tile.offsetLeft - first);
		widths = tiles.map((tile) => tile.offsetWidth);
		const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
		loop = base[base.length - 1] + widths[widths.length - 1] + gap;
		edge = first; // the page margin to the left of the first photo
		place();
	};

	// x is how far the strip has travelled. Each photo sits at its resting place minus x, wrapped around the
	// loop so it reappears at the end once it's fully past the left edge of the window.
	let x = 0;
	const place = () => {
		if (!loop) return;
		tiles.forEach((tile, i) => {
			const w = widths[i] + edge;
			const p = ((base[i] - x + w) % loop + loop) % loop - w;
			tile.style.transform = `translate3d(${p - base[i]}px, 0, 0)`;
		});
	};

	let visible = false, seen = false, hovered = false, down = false, moved = false, frame = 0, last = 0;
	let startX = 0, startY = 0, startPos = 0, velocity = 0, lastMoveX = 0, lastMoveAt = 0, resumeAt = 0;
	let paused = still;

	// The pause button sits at the right end of the project's title line.
	let button = null;
	const setPaused = (value) => {
		paused = value;
		if (!button) return;
		button.textContent = paused ? LABELS.play : LABELS.pause;
		button.setAttribute("aria-pressed", String(paused));
	};
	if (!still) {
		button = document.createElement("button");
		button.type = "button";
		button.className = "strip-toggle";
		button.setAttribute("aria-label", `${LABELS.pause}: ${track.getAttribute("aria-label") || ""}`.trim());
		button.addEventListener("click", () => setPaused(!paused));
		track.closest(".project")?.querySelector(".project-head")?.append(button);
		setPaused(false);
	}

	const kick = () => { if (!frame && visible) frame = requestAnimationFrame(tick); };

	track.addEventListener("pointerdown", (e) => {
		if (e.pointerType === "mouse" && e.button !== 0) return;
		down = true; moved = false; velocity = 0;
		startX = lastMoveX = e.clientX; startY = e.clientY; startPos = x; lastMoveAt = performance.now();
	});
	track.addEventListener("pointermove", (e) => {
		if (!down) return;
		const dx = e.clientX - startX;
		if (!moved) {
			// A mostly vertical swipe is a page scroll: let it go.
			if (Math.abs(e.clientY - startY) > Math.abs(dx) && e.pointerType !== "mouse") { down = false; return; }
			if (Math.abs(dx) < 5) return;
			moved = true;
			setPaused(true);
			track.classList.add("is-dragging");
			try { track.setPointerCapture(e.pointerId); } catch (err) { /* the pointer is already gone */ }
		}
		const now = performance.now();
		velocity = (lastMoveX - e.clientX) / Math.max(1, now - lastMoveAt) * 1000; // px per second
		lastMoveX = e.clientX; lastMoveAt = now;
		x = startPos - dx;
		place();
	});
	const release = () => {
		if (!down) return;
		down = false;
		track.classList.remove("is-dragging");
		kick(); // glide to a stop
	};
	track.addEventListener("pointerup", release);
	track.addEventListener("pointercancel", release);
	track.addEventListener("dragstart", (e) => e.preventDefault());
	track.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hovered = true; });
	track.addEventListener("pointerleave", () => { hovered = false; });
	track.addEventListener("keydown", (e) => {
		if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
		e.preventDefault();
		setPaused(true);
		velocity = e.key === "ArrowRight" ? 1400 : -1400;
		kick();
	});

	const tick = (now) => {
		frame = 0;
		if (!visible) return;
		const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
		last = now;
		if (!down) {
			if (Math.abs(velocity) > 5) {
				x += velocity * dt; // momentum after a drag or a key press, easing out
				velocity *= Math.pow(0.004, dt);
			} else if (!hovered && !paused && now >= resumeAt) {
				x += speed * dt;
			}
			place();
		}
		frame = requestAnimationFrame(tick);
	};

	new ResizeObserver(measure).observe(track);
	originals.forEach((tile) => {
		const img = tile.matches("img") ? tile : tile.querySelector("img");
		if (img && !img.complete) img.addEventListener("load", measure, { once: true });
	});
	new IntersectionObserver(([entry]) => {
		visible = entry.isIntersecting;
		if (visible && !seen) { seen = true; resumeAt = performance.now() + HOLD; }
		if (visible && !frame) { last = 0; frame = requestAnimationFrame(tick); }
	}, { threshold: 0.5 }).observe(track);
});

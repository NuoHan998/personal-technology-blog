/**
 * CRT Boot Animation
 * Runs ONCE on first page load (sessionStorage-gated).
 * 0.3s scanline flicker + text-only RGB chromatic aberration via text-shadow.
 * Respects prefers-reduced-motion.
 */
(function() {
	// Guard: SSG build (no sessionStorage in Node)
	if (typeof sessionStorage === 'undefined') return;
	// Guard: reduced motion preference
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	// Guard: already played this session
	if (sessionStorage.getItem('crt-booted')) return;

	sessionStorage.setItem('crt-booted', '1');

	// Create overlay
	const overlay = document.createElement('div');
	overlay.id = 'crt-boot-overlay';
	overlay.style.cssText =
		'position:fixed;inset:0;z-index:9999;background:#0a0a0f;' +
		'pointer-events:none;opacity:1;transition:opacity 0.15s;';
	document.body.appendChild(overlay);

	// Scanline flicker: 3 rapid flashes in 300ms
	let flashes = 0;
	const maxFlashes = 3;
	const interval = setInterval(function() {
		overlay.style.opacity = flashes % 2 === 0 ? '0.85' : '0.3';
		flashes++;
		if (flashes >= maxFlashes) {
			clearInterval(interval);
			// Fade out
			overlay.style.opacity = '0';
			setTimeout(function() {
				if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
			}, 150);
		}
	}, 100);
})();

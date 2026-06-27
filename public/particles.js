/**
 * Mouse Trail Particles — Neon Cyberpunk Edition
 * Self-terminating rAF loop. Touch-disabled. Throttled creation.
 */
(function() {
	// Guard: SSG build
	if (typeof document === 'undefined') return;
	// Guard: touch device
	if (window.matchMedia('(pointer: coarse)').matches) return;
	// Guard: reduced motion
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	var canvas = document.createElement('canvas');
	canvas.id = 'particle-canvas';
	canvas.style.cssText =
		'position:fixed;top:0;left:0;pointer-events:none;z-index:9999;';
	document.body.appendChild(canvas);

	var ctx = canvas.getContext('2d');
	var particles = [];
	var MAX = 50;
	var rafId = null;
	var mouseX = -100;
	var mouseY = -100;
	var lastSpawn = 0;
	var SPAWN_INTERVAL = 40; // ms between spawns (~25fps creation rate)

	function resize() {
		canvas.width = window.innerWidth;
		canvas.height = window.innerHeight;
	}
	resize();
	window.addEventListener('resize', resize);

	function createParticle(x, y) {
		var angle = Math.random() * Math.PI * 2;
		var speed = 1 + Math.random() * 2.5;
		return {
			x: x,
			y: y,
			vx: Math.cos(angle) * speed,
			vy: Math.sin(angle) * speed,
			life: 1.0,
			decay: 0.01 + Math.random() * 0.02,
			radius: 2 + Math.random() * 3,
			color: Math.random() > 0.5 ? '#ff2d95' : '#00f0ff',
		};
	}

	document.addEventListener('mousemove', function(e) {
		mouseX = e.clientX;
		mouseY = e.clientY;
		var now = Date.now();
		if (now - lastSpawn < SPAWN_INTERVAL) return;
		lastSpawn = now;
		if (particles.length < MAX) {
			particles.push(createParticle(mouseX, mouseY));
		}
		// Restart rAF if stopped
		if (!rafId) {
			rafId = requestAnimationFrame(tick);
		}
	});

	function tick() {
		ctx.clearRect(0, 0, canvas.width, canvas.height);

		for (var i = particles.length - 1; i >= 0; i--) {
			var p = particles[i];
			p.x += p.vx;
			p.y += p.vy;
			p.vy += 0.02; // gravity
			p.vx *= 0.96;  // friction
			p.vy *= 0.96;
			p.life -= p.decay;

			if (p.life <= 0) {
				particles.splice(i, 1);
				continue;
			}

			ctx.globalAlpha = p.life;
			ctx.fillStyle = p.color;
			ctx.shadowBlur = 6;
			ctx.shadowColor = p.color;
			ctx.beginPath();
			ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
			ctx.fill();
			ctx.shadowBlur = 0;
		}
		ctx.globalAlpha = 1;

		// Self-terminate when empty
		if (particles.length === 0) {
			rafId = null;
			return;
		}
		rafId = requestAnimationFrame(tick);
	}

	// Handle Astro View Transitions: clean up on navigation
	document.addEventListener('astro:before-swap', function() {
		if (rafId) {
			cancelAnimationFrame(rafId);
			rafId = null;
		}
	});
})();

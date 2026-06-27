/**
 * Live2D 看板娘
 * Loads a Live2D model in the bottom-right corner.
 * Hidden on mobile / touch devices. Respects reduced motion.
 */
(function() {
	if (typeof window === 'undefined') return;
	if (window.matchMedia('(pointer: coarse)').matches) return;
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	if (window.innerWidth < 768) return;

	var script = document.createElement('script');
	script.src = 'https://fastly.jsdelivr.net/npm/live2d-widget@3.1.4/lib/L2Dwidget.0.min.js';
	script.onload = function() {
		if (typeof L2Dwidget === 'undefined') return;
		L2Dwidget.init({
			model: {
				jsonPath: 'https://unpkg.com/live2d-widget-model-hijiki@1.0.5/assets/hijiki.model.json',
				scale: 1,
			},
			display: {
				position: 'right',
				width: 140,
				height: 280,
				hOffset: 0,
				vOffset: -20,
			},
			mobile: { show: false },
			react: { opacityDefault: 0.8, opacityOnHover: 0.3 },
		});
	};
	document.body.appendChild(script);
})();

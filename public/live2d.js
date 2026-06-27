/**
 * Live2D 看板娘
 * 一行 autoload——移动端/触屏/reduced-motion 自动跳过
 */
(function() {
	if (typeof window === 'undefined') return;
	if (window.matchMedia('(pointer: coarse)').matches) return;
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	if (window.innerWidth < 768) return;

	var s = document.createElement('script');
	s.src = 'https://fastly.jsdelivr.net/gh/stevenjoezhang/live2d-widget@latest/autoload.js';
	document.body.appendChild(s);
})();

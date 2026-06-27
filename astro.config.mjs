// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// Shiki transformer: inject data-language attribute for neon left-border CSS
function langDataTransformer() {
	return {
		name: 'lang-data',
		pre(node) {
			const code = node.children?.find(c => c.type === 'element' && c.tagName === 'code');
			if (!code) return;
			const cls = Array.isArray(code.properties?.class) ? code.properties.class.join(' ') : code.properties?.class || '';
			const match = cls.match(/language-(\w+)/);
			if (match) {
				node.properties = node.properties || {};
				node.properties['data-language'] = match[1];
			}
		},
	};
}

// https://astro.build/config
export default defineConfig({
	site: process.env.VERCEL_URL
		? `https://${process.env.VERCEL_URL}`
		: process.env.VERCEL_ENV === 'production'
			? 'https://你的域名.vercel.app'
			: 'http://localhost:4321',
	integrations: [mdx(), sitemap()],
	markdown: {
		shikiConfig: {
			theme: 'github-dark',
			transformers: [langDataTransformer()],
		},
	},
});

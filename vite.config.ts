import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter({
				pages: 'results',
				assets: 'results',
				fallback: 'index.html',
				strict: false
			}),
			output: { bundleStrategy: 'inline' },
			router: { type: 'hash' },
			paths: { relative: true }
		})
	],
	build: { assetsInlineLimit: Infinity }
});

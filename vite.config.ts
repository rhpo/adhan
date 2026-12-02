import adapter from '@sveltejs/adapter-auto';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter(),
			output: { bundleStrategy: 'inline' },
			router: { type: 'hash' },
			paths: { relative: true },
			serviceWorker: { register: false }
		})
	],
	build: {
		target: 'chrome61',
		cssTarget: 'chrome61',
		assetsInlineLimit: Infinity
	}
});

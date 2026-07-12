// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

/**
 * GitHub Pages:
 *   SITE=https://<user>.github.io BASE=/<repo> npm run build
 * Local default uses root base for simpler preview.
 */
const site = process.env.SITE || 'https://example.github.io';
const base = process.env.BASE || '/';

const scriptBase = base === '/' ? '' : base.replace(/\/$/, '');

export default defineConfig({
	site,
	base,
	integrations: [
		starlight({
			title: '投资入门',
			description: '美股、期权与加密货币精简词条阅读站',
			defaultLocale: 'root',
			locales: {
				root: {
					label: '简体中文',
					lang: 'zh-CN',
				},
			},
			social: [
				{
					icon: 'github',
					label: '来源仓库',
					href: 'https://github.com/xuchonglang/investing-for-beginners',
				},
			],
			customCss: ['./src/styles/custom.css'],
			pagination: true,
			tableOfContents: false,
			lastUpdated: false,
			head: [
				{
					tag: 'script',
					attrs: {
						src: `${scriptBase}/reading-progress.js`,
						defer: true,
					},
				},
			],
			sidebar: [
				{
					label: '01 · 入门指南',
					items: [{ autogenerate: { directory: '01-入门指南' } }],
				},
				{
					label: '02 · 美股入门',
					collapsed: true,
					items: [{ autogenerate: { directory: '02-美股入门' } }],
				},
				{
					label: '03 · 期权进阶',
					collapsed: true,
					items: [{ autogenerate: { directory: '03-期权进阶' } }],
				},
				{
					label: '04 · 加密货币',
					collapsed: true,
					items: [{ autogenerate: { directory: '04-加密货币' } }],
				},
				{
					label: '05 · 术语示例',
					collapsed: true,
					items: [{ autogenerate: { directory: '05-术语示例' } }],
				},
			],
		}),
	],
});

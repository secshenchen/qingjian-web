import BookOpenIcon from 'phosphor-svelte/lib/BookOpenIcon';
import ChartBarIcon from 'phosphor-svelte/lib/ChartBarIcon';
import LeafIcon from 'phosphor-svelte/lib/LeafIcon';
import ListIcon from 'phosphor-svelte/lib/ListIcon';
import TextAaIcon from 'phosphor-svelte/lib/TextAaIcon';
import TranslateIcon from 'phosphor-svelte/lib/TranslateIcon';
import { m } from '$lib/paraglide/messages';
import { transparencyEntries } from '$lib/transparency';

/** phosphor-svelte 图标组件类型，从任一图标推导 */
export type PhosphorIcon = typeof LeafIcon;

/** 文案是消息函数：渲染时调用才拿得到当前请求的语言，模块加载时调用会定死成一种语言 */
export type Text = () => string;

export type Entry = {
	icon: PhosphorIcon;
	title: Text;
	desc: Text;
};

/** 导航项：一项对应一个真实页面，path 交给 resolve() 解析 */
export const navLinks = [
	{ label: m.nav_home, path: '/' },
	{ label: m.nav_docs, path: '/docs' },
	{ label: m.nav_themes, path: '/themes' },
	{ label: m.nav_download, path: '/download' },
	{ label: m.nav_privacy, path: '/privacy' },
	{ label: m.nav_about, path: '/about' },
	// 公开说明页只在构建时从私有仓库拉到内容才有，没有就不出现在导航里
	...(transparencyEntries.length
		? [{ label: m.nav_transparency, path: '/transparency' } as const]
		: [])
] as const;

/** 导航项是否对应当前页：首页只认根路径，其他项连同它下面的子页（/docs/xxx 也算在「文档」里）；pathname 是去掉语言前缀的 */
export function isCurrentPath(pathname: string, path: string): boolean {
	if (path === '/') return pathname === '/';
	return pathname === path || pathname.startsWith(`${path}/`);
}

/** 关于页的引擎流程，每格两行说明 */
export const engineFlow: { icon: PhosphorIcon; title: Text; lines: [Text, Text] }[] = [
	{ icon: TextAaIcon, title: m.flow_segment_title, lines: [m.flow_segment_1, m.flow_segment_2] },
	{ icon: BookOpenIcon, title: m.flow_lookup_title, lines: [m.flow_lookup_1, m.flow_lookup_2] },
	{ icon: ListIcon, title: m.flow_sentence_title, lines: [m.flow_sentence_1, m.flow_sentence_2] },
	{ icon: ChartBarIcon, title: m.flow_rank_title, lines: [m.flow_rank_1, m.flow_rank_2] },
	{ icon: TranslateIcon, title: m.flow_gloss_title, lines: [m.flow_gloss_1, m.flow_gloss_2] }
];

import { m } from '$lib/paraglide/messages';
import { compareVersions, latest } from '$lib/releases';
import index from '../content/themes.json';

/**
 * 主题内容层：`scripts/sync-themes.mjs` 从主题仓库同步来的列表与各主题 README。
 * 投稿主题在前（按名字），内置主题的源文件（examples/）排在后面。
 */

export type ThemeScreenshot = {
	src: string;

	/** 文件名：五个显示面 vertical / horizontal / panel / keyboard / status（深色加 -dark），或作者的额外截图 01-xxx.png */
	name: string;
};

export type ThemeEntry = {
	id: string;

	name: string;

	author: string;

	/** SPDX 许可证标识 */
	license: string;

	/** 一句话介绍 */
	description: string;

	version: string;

	/** 能正确显示这个主题的最低青简版本（主题的 meta.min_qingjian）；null 是没要求 */
	minQingjian: string | null;

	tags: string[];

	/** 锁定的外观；null 是浅色深色都有 */
	appearance: 'light' | 'dark' | null;

	/** 内置主题的源文件：青简自带，不提供下载 */
	example: boolean;

	cover: string | null;

	screenshots: ThemeScreenshot[];

	/** 主题文件夹的 zip；内置主题为 null */
	download: string | null;

	/** GitHub 上的主题文件夹 */
	source: string;
};

export const themes: ThemeEntry[] = (index as ThemeEntry[]).toSorted(
	(a, b) => Number(a.example) - Number(b.example) || a.name.localeCompare(b.name, 'zh')
);

/** 主题要求的青简版本还没发布：现在能下到的青简导入后可能显示不出来 */
export function needsUnreleased(theme: ThemeEntry): boolean {
	return theme.minQingjian !== null && compareVersions(theme.minQingjian, latest.version) > 0;
}

export function findTheme(id: string): ThemeEntry | undefined {
	return themes.find((theme) => theme.id === id);
}

const readmes = import.meta.glob('/src/content/themes/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

/** 主题的 README 原文；只在服务端（预渲染时）用 */
export function themeReadme(id: string): string {
	return readmes[`/src/content/themes/${id}.md`] ?? '';
}

/** 青简画的五个显示面，详情页按这个顺序排 */
const SURFACES = [
	['vertical', () => m.shot_vertical()],
	['horizontal', () => m.shot_horizontal()],
	['panel', () => m.shot_panel()],
	['keyboard', () => m.shot_keyboard()],
	['status', () => m.shot_status()]
] as const;

/** 详情页的一项截图：显示面有浅色、深色两张（锁定外观的主题只有一张），作者的额外截图各占一项 */
export type ShotGroup = {
	id: string;

	label: string;

	light: ThemeScreenshot | null;

	dark: ThemeScreenshot | null;
};

export function screenshotGroups(screenshots: ThemeScreenshot[]): ShotGroup[] {
	const byName = new Map(screenshots.map((shot) => [shot.name, shot]));
	const groups: ShotGroup[] = SURFACES.map(([id, label]) => ({
		id,
		label: label(),
		light: byName.get(`${id}.png`) ?? null,
		dark: byName.get(`${id}-dark.png`) ?? null
	})).filter((group) => group.light || group.dark);
	const known = new Set(SURFACES.flatMap(([id]) => [`${id}.png`, `${id}-dark.png`]));
	for (const shot of screenshots) {
		if (known.has(shot.name)) continue;
		const label = shot.name.replace(/^\d{2}-/, '').replace(/\.png$/, '');
		groups.push({ id: shot.name, label, light: shot, dark: null });
	}
	return groups;
}

/** 外观的说明文字 */
export function appearanceLabel(appearance: ThemeEntry['appearance']): string {
	if (appearance === 'light') return m.appearance_light();
	if (appearance === 'dark') return m.appearance_dark();
	return m.appearance_both();
}

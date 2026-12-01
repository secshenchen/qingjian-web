/**
 * 把一版的更新日志按 CHANGELOG 的写法分组，给下载页分块排版用：
 * 加粗开头的是重点（`**已知问题…**` 单独一组），`Windows：` 这类前缀归到各平台，
 * `修：` 一条里用「；」隔开的几项拆开成修复列表，其余是新功能与改进。
 */
import { splitContributors, type Contributor, type PlatformId } from '$lib/releases';

/** `scope` 是标题后括号里注明的适用平台，比如「Windows、macOS、Linux」 */
export type Highlight = { title: string; scope: string; body: string };

export type GroupedNotes = {
	highlights: Highlight[];
	improvements: string[];
	platforms: Record<PlatformId, string[]>;
	fixes: string[];
	known: string[];
	contributors: Contributor[];
};

/** 平台前缀统一写英文平台名；0.3.4 及更早的日志里有写成「安卓：」的，一并认 */
const PLATFORM_PREFIX: [RegExp, PlatformId][] = [
	[/^Windows[：:]\s*/, 'windows'],
	[/^macOS[：:]\s*/, 'macos'],
	[/^Linux[：:]\s*/, 'linux'],
	[/^(?:安卓|Android)[：:]\s*/, 'android']
];

export function groupNotes(notes: string[]): GroupedNotes {
	const split = splitContributors(notes);
	const grouped: GroupedNotes = {
		highlights: [],
		improvements: [],
		platforms: { macos: [], windows: [], linux: [], android: [] },
		fixes: [],
		known: [],
		contributors: split.contributors
	};
	for (const note of split.notes) {
		if (/^\*\*已知问题/.test(note)) {
			// 整条加粗，去掉「已知问题」字样与加粗记号，留下「（Windows）：」这类说明
			grouped.known.push(
				note
					.replace(/^\*\*已知问题[：:]?/, '')
					.replace(/\*\*$/, '')
					.trim()
			);
			continue;
		}
		const bold = /^\*\*(.+?)\*\*[：:]?\s*/.exec(note);
		if (bold) {
			const rest = note.slice(bold[0].length);
			const scope = /^（([^）]+)）[：:]\s*/.exec(rest);
			grouped.highlights.push({
				title: bold[1],
				scope: scope?.[1] ?? '',
				body: scope ? rest.slice(scope[0].length) : rest
			});
			continue;
		}
		const platform = PLATFORM_PREFIX.find(([prefix]) => prefix.test(note));
		if (platform) {
			grouped.platforms[platform[1]].push(note.replace(platform[0], ''));
			continue;
		}
		if (/^修[：:]/.test(note)) {
			grouped.fixes.push(
				...note
					.replace(/^修[：:]\s*/, '')
					.split('；')
					.map((item) => item.trim())
					.filter(Boolean)
			);
			continue;
		}
		grouped.improvements.push(note);
	}
	return grouped;
}

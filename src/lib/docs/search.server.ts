import { allPages, findGroup } from './content';
import { headingId } from './render';
import type { SearchDoc, SearchSection } from './search-types';
import type { Locale } from '$lib/i18n';

/** 把 Markdown 片段洗成干净纯文本，用于客户端搜索与摘要预览 */
function stripMarkdown(source: string): string {
	return source
		.replace(/^```[^\n]*$/gm, ' ')
		.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
		.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
		.replace(/<[^>]+>/g, ' ')
		.replace(/^\s*[-*+]\s+/gm, ' ')
		.replace(/^\s*>\s?/gm, ' ')
		.replace(/^\|?[\s:-]+\|[\s|:-]*$/gm, ' ')
		.replace(/\|/g, ' ')
		.replace(/[`*_~]/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

/** 按 ## / ### / #### 标题把一页 Markdown 切成章节，锚点 id 与 render.ts 的 headingId 保持一致 */
function splitSections(body: string): SearchSection[] {
	const sections: SearchSection[] = [];
	const lines = body.split(/\r?\n/);

	let currentId = '';
	let currentHeading = '';
	let buffer: string[] = [];
	let inFence = false;

	const flush = () => {
		const text = stripMarkdown(buffer.join('\n'));
		if (currentHeading || text) {
			sections.push({
				id: currentId,
				heading: currentHeading,
				text
			});
		}
		buffer = [];
	};

	for (const line of lines) {
		if (/^\s*```/.test(line)) {
			inFence = !inFence;
			continue;
		}
		if (!inFence) {
			const match = /^(#{2,4})\s+(.+?)\s*#*\s*$/.exec(line);
			if (match) {
				flush();
				const heading = stripMarkdown(match[2]);
				currentHeading = heading;
				currentId = headingId(heading);
				continue;
			}
		}
		buffer.push(line);
	}
	flush();

	return sections;
}

const cache = new Map<Locale, SearchDoc[]>();

/** 生成某一语言的文档搜索索引（仅在构建预渲染时执行） */
export function buildSearchIndex(locale: Locale): SearchDoc[] {
	const cached = cache.get(locale);
	if (cached) return cached;

	const docs: SearchDoc[] = allPages(locale).map((page) => {
		const group = page.group && page.group !== page.slug ? findGroup(page.group, locale) : null;
		return {
			slug: page.slug,
			title: page.meta.title,
			group: group ? group.meta.title : '',
			description: page.meta.description,
			sections: splitSections(page.body)
		};
	});

	cache.set(locale, docs);
	return docs;
}

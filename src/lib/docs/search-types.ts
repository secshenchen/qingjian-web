/** 单个章节的检索单元 */
export type SearchSection = {
	/** 标题锚点 id；页首导语为空串 */
	id: string;
	/** 标题纯文本；页首导语为空串 */
	heading: string;
	/** 去掉 Markdown 语法后的纯文本 */
	text: string;
};

/** 单页文档的检索条目 */
export type SearchDoc = {
	slug: string;
	title: string;
	/** 所属分组名称，首页为空串 */
	group: string;
	description: string;
	sections: SearchSection[];
};

/** 命中后展示的一条结果 */
export type SearchHit = {
	slug: string;
	sectionId: string;
	title: string;
	group: string;
	heading: string;
	snippet: string;
	score: number;
};

export type HighlightSegment = {
	text: string;
	match: boolean;
};

/** 把搜索词按空白拆成去重的小写词元，支持中英文混搜 */
export function tokenizeQuery(raw: string): string[] {
	const cleaned = raw.trim().toLowerCase();
	if (!cleaned) return [];
	return [...new Set(cleaned.split(/\s+/).filter(Boolean))];
}

function countOccurrences(haystack: string, needle: string): number {
	let count = 0;
	let pos = 0;
	while ((pos = haystack.indexOf(needle, pos)) !== -1) {
		count += 1;
		pos += needle.length;
		if (count >= 8) break;
	}
	return count;
}

/** 从正文里截取包含第一个命中词的摘要窗口 */
function extractSnippet(text: string, terms: string[], maxLen = 112): string {
	if (!text) return '';
	const lower = text.toLowerCase();
	let first = -1;
	for (const term of terms) {
		const idx = lower.indexOf(term);
		if (idx !== -1 && (first === -1 || idx < first)) first = idx;
	}
	if (first === -1) {
		return text.length > maxLen ? `${text.slice(0, maxLen).trimEnd()}…` : text;
	}
	const lead = 34;
	const start = Math.max(0, first - lead);
	const end = Math.min(text.length, start + maxLen);
	const prefix = start > 0 ? '…' : '';
	const suffix = end < text.length ? '…' : '';
	return `${prefix}${text.slice(start, end).trim()}${suffix}`;
}

/** 把文本按命中词切分为高亮片段，避免使用 {@html} */
export function highlightSegments(text: string, query: string): HighlightSegment[] {
	const terms = tokenizeQuery(query).sort((a, b) => b.length - a.length);
	if (!text || !terms.length) return [{ text, match: false }];

	const lower = text.toLowerCase();
	const segments: HighlightSegment[] = [];
	let cursor = 0;

	while (cursor < text.length) {
		let bestIdx = -1;
		let bestLen = 0;
		for (const term of terms) {
			const idx = lower.indexOf(term, cursor);
			if (
				idx !== -1 &&
				(bestIdx === -1 || idx < bestIdx || (idx === bestIdx && term.length > bestLen))
			) {
				bestIdx = idx;
				bestLen = term.length;
			}
		}
		if (bestIdx === -1) {
			segments.push({ text: text.slice(cursor), match: false });
			break;
		}
		if (bestIdx > cursor) {
			segments.push({ text: text.slice(cursor, bestIdx), match: false });
		}
		segments.push({ text: text.slice(bestIdx, bestIdx + bestLen), match: true });
		cursor = bestIdx + bestLen;
	}
	return segments;
}

/**
 * 客户端全量文档搜索：
 * - 多词查询要求页面（标题/简介/章节）至少覆盖全部词元，单章节内全部命中加权最高；
 * - 每页最多返回 2 条章节命中，避免长页刷屏。
 */
export function searchDocs(docs: SearchDoc[], rawQuery: string, limit = 12): SearchHit[] {
	const terms = tokenizeQuery(rawQuery);
	if (!terms.length) return [];
	const fullQuery = rawQuery.trim().toLowerCase();

	const allHits: SearchHit[] = [];

	for (const doc of docs) {
		const titleLower = doc.title.toLowerCase();
		const descLower = doc.description.toLowerCase();
		const groupLower = doc.group.toLowerCase();
		const pageHeader = `${titleLower} ${descLower} ${groupLower}`;

		let titleScore = 0;
		for (const term of terms) {
			if (titleLower === term) titleScore += 45;
			else if (titleLower.includes(term)) titleScore += 28;
			if (descLower.includes(term)) titleScore += 12;
			if (groupLower.includes(term)) titleScore += 6;
		}
		if (terms.length > 1 && titleLower.includes(fullQuery)) titleScore += 24;

		const pageHits: SearchHit[] = [];

		for (const section of doc.sections) {
			const headingLower = section.heading.toLowerCase();
			const textLower = section.text.toLowerCase();
			const combined = `${pageHeader} ${headingLower} ${textLower}`;

			if (!terms.every((term) => combined.includes(term))) continue;

			let score = titleScore;
			let localMatch = false;

			for (const term of terms) {
				if (headingLower.includes(term)) {
					score += 20;
					localMatch = true;
				}
				const bodyCount = countOccurrences(textLower, term);
				if (bodyCount > 0) {
					score += 5 + Math.min(bodyCount, 5) * 2;
					localMatch = true;
				}
			}

			if (terms.length > 1 && (headingLower.includes(fullQuery) || textLower.includes(fullQuery))) {
				score += 14;
			}
			// 词元都出现在同一章节里（而非跨标题与正文拼凑）时额外加分
			const sectionOwn = `${headingLower} ${textLower}`;
			if (terms.every((term) => sectionOwn.includes(term))) score += 10;

			// 如果只命中了页标题/简介、本章节本身没命中，只在页首章节出一条代表结果
			if (!localMatch && section.id !== '') continue;

			const snippetSource =
				localMatch && section.text ? section.text : doc.description || section.text;

			pageHits.push({
				slug: doc.slug,
				sectionId: section.id,
				title: doc.title,
				group: doc.group,
				heading: section.heading,
				snippet: extractSnippet(snippetSource, terms),
				score
			});
		}

		// 若整页靠标题+简介命中但没有导语章节，也补一条页级结果
		if (!pageHits.length && terms.every((term) => pageHeader.includes(term))) {
			const fallbackText = doc.description || doc.sections[0]?.text || '';
			pageHits.push({
				slug: doc.slug,
				sectionId: '',
				title: doc.title,
				group: doc.group,
				heading: '',
				snippet: extractSnippet(fallbackText, terms),
				score: titleScore + 5
			});
		}

		pageHits.sort((a, b) => b.score - a.score);
		allHits.push(...pageHits.slice(0, 2));
	}

	allHits.sort((a, b) => b.score - a.score || a.slug.localeCompare(b.slug));
	return allHits.slice(0, limit);
}

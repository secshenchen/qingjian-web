/** 一次由文档搜索触发的页内定位请求（仅存于客户端内存，不污染地址栏 URL） */
export type SearchJump = {
	slug: string;
	sectionId: string;
	terms: string[];
};

let pending: SearchJump | null = null;

/** 在点击搜索结果或回车跳转前记下目标，供目标文档页到达后高亮定位 */
export function queueSearchJump(jump: SearchJump): void {
	pending = jump;
}

/** 取出并清空当前页对应的待高亮目标 */
export function consumeSearchJump(slug: string): SearchJump | null {
	if (!pending || pending.slug !== slug) return null;
	const current = pending;
	pending = null;
	return current;
}

function headingDepth(el: Element): number {
	const match = /^H([2-4])$/.exec(el.tagName);
	return match ? Number(match[1]) : 0;
}

/** 收集目标章节（从锚点标题到下一个同级或更高级标题之前）包含的顶级元素 */
function sectionElements(
	container: HTMLElement,
	sectionId: string
): {
	heading: HTMLElement | null;
	elements: HTMLElement[];
} {
	if (sectionId) {
		const target = document.getElementById(sectionId);
		if (target && container.contains(target)) {
			const depth = headingDepth(target);
			const elements: HTMLElement[] = [];
			let cursor = target.nextElementSibling;
			while (cursor) {
				const nextDepth = headingDepth(cursor);
				if (depth > 0 && nextDepth > 0 && nextDepth <= depth) break;
				if (cursor instanceof HTMLElement) elements.push(cursor);
				cursor = cursor.nextElementSibling;
			}
			return { heading: target, elements };
		}
	}

	// 页首导语：取第一个 h2 之前的元素
	const elements: HTMLElement[] = [];
	for (const child of container.children) {
		if (headingDepth(child) === 2) break;
		if (child instanceof HTMLElement && !child.classList.contains('not-doc')) {
			elements.push(child);
		}
	}
	return { heading: null, elements };
}

/** 从章节元素中展开适合单独高亮的内容块（段落、列表项、表格行、引用、代码块） */
function collectBlocks(elements: HTMLElement[]): HTMLElement[] {
	const blocks: HTMLElement[] = [];
	for (const el of elements) {
		if (el.matches('p, blockquote, pre')) {
			blocks.push(el);
		} else if (el.matches('ul, ol')) {
			for (const item of el.querySelectorAll<HTMLElement>(':scope > li')) {
				blocks.push(item);
			}
		} else if (el.classList.contains('table-wrap') || el.tagName === 'TABLE') {
			for (const row of el.querySelectorAll<HTMLElement>('tbody tr')) {
				blocks.push(row);
			}
		}
	}
	return blocks;
}

function pickBestBlock(
	heading: HTMLElement | null,
	blocks: HTMLElement[],
	terms: string[]
): HTMLElement | null {
	if (!terms.length) return heading ?? blocks[0] ?? null;

	const candidates = heading ? [heading, ...blocks] : blocks;
	// 优先选包含全部搜索词的内容块（若标题与正文块都含全部词，若只是标题匹配则优先标题）
	for (const el of candidates) {
		const text = (el.textContent ?? '').toLowerCase();
		if (terms.every((term) => text.includes(term))) return el;
	}
	// 其次选命中词数最多的块
	let best: HTMLElement | null = null;
	let bestCount = 0;
	for (const el of candidates) {
		const text = (el.textContent ?? '').toLowerCase();
		let count = 0;
		for (const term of terms) {
			if (text.includes(term)) count += 1;
		}
		if (count > bestCount) {
			best = el;
			bestCount = count;
		}
	}
	return best ?? heading ?? blocks[0] ?? null;
}

/**
 * 定位并短暂高亮搜索命中的文档块，返回清理函数。
 * - 若命中的是章节内的具体段落/列表项/表格行，自动平滑滚至视口中上部；
 * - 高亮样式在动画结束后自动移除，不残留 DOM 修改。
 */
export function highlightSearchTarget(container: HTMLElement, jump: SearchJump): () => void {
	const { heading, elements } = sectionElements(container, jump.sectionId);
	const blocks = collectBlocks(elements);
	const target = pickBestBlock(heading, blocks, jump.terms);
	if (!target) return () => {};

	const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	// 重新触发同名 CSS 动画前先清一次类并强制回流
	target.classList.remove('doc-search-hit');
	void target.offsetWidth;
	target.classList.add('doc-search-hit');

	// 目标块不是标题本身（或不在当前视口舒适区）时滚进视野中央
	const rect = target.getBoundingClientRect();
	const comfortablyVisible = rect.top >= 88 && rect.bottom <= window.innerHeight - 60;
	if (!comfortablyVisible) {
		target.scrollIntoView({
			block: target === heading ? 'start' : 'center',
			behavior: reducedMotion ? 'auto' : 'smooth'
		});
	}

	const timer = window.setTimeout(() => {
		target.classList.remove('doc-search-hit');
	}, 2600);

	return () => {
		window.clearTimeout(timer);
		target.classList.remove('doc-search-hit');
	};
}

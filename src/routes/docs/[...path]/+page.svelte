<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import ArrowLeftIcon from 'phosphor-svelte/lib/ArrowLeftIcon';
	import ArrowRightIcon from 'phosphor-svelte/lib/ArrowRightIcon';
	import CaretRightIcon from 'phosphor-svelte/lib/CaretRightIcon';
	import DocSearch from '$lib/components/docs/DocSearch.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { consumeSearchJump, highlightSearchTarget } from '$lib/docs/search-highlight';
	import { localized } from '$lib/i18n';
	import { m } from '$lib/paraglide/messages';
	import { getLocale } from '$lib/paraglide/runtime';
	import '$lib/docs/doc.css';

	let { data } = $props();

	/** 文档内的站内地址；首页是 /docs 本身 */
	const href = (slug: string) => localized(resolve('/docs/[...path]', { path: slug }));

	/** 侧栏分组默认全部展开；点箭头可以手动收起，换页时收起的状态保留 */
	let manual = $state<Record<string, boolean>>({});
	const isOpen = (group: string) => manual[group] ?? true;
	const toggle = (group: string) => {
		manual = { ...manual, [group]: !isOpen(group) };
	};

	/** 页内目录高亮的二级标题：滚动时取最后一个顶部已越过导航栏下沿的；地址栏的 # 跟着它走，复制链接就是当前这一节 */
	let active = $state('');

	let docEl = $state<HTMLDivElement | null>(null);
	let clearHighlight: (() => void) | null = null;

	/** 搜索结果跳转到达后，短暂高亮对应的内容块 */
	function applySearchHighlight() {
		if (!docEl) return;
		const jump = consumeSearchJump(data.slug);
		if (!jump) return;
		clearHighlight?.();
		clearHighlight = highlightSearchTarget(docEl, jump);
	}

	afterNavigate(() => {
		requestAnimationFrame(applySearchHighlight);
	});

	$effect(() => () => clearHighlight?.());

	$effect(() => {
		const OFFSET = 130;
		let frame = 0;
		const ids = data.toc.map((entry) => entry.id);
		const update = () => {
			frame = 0;
			let current = ids[0] ?? '';
			for (const id of ids) {
				const element = document.getElementById(id);
				if (element && element.getBoundingClientRect().top <= OFFSET) current = id;
			}
			const bottom = window.innerHeight + window.scrollY;
			if (ids.length && bottom >= document.documentElement.scrollHeight - 2) current = ids.at(-1)!;
			if (current !== active) {
				active = current;
				// 还在第一个标题上方时不挂 #，地址保持整页
				const atTop =
					!ids.length ||
					(document.getElementById(ids[0])?.getBoundingClientRect().top ?? 0) > OFFSET;
				const hash = atTop ? '' : `#${encodeURIComponent(current)}`;
				if (hash !== location.hash)
					history.replaceState(history.state, '', `${location.pathname}${location.search}${hash}`);
			}
		};
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		update();
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule);
		return () => {
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			if (frame) cancelAnimationFrame(frame);
		};
	});
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- 站内链接经 localized()：先 resolve()，再加语言前缀 -->

<Seo
	title={data.slug ? data.meta.title : m.docs_title()}
	description={data.meta.description || m.docs_seo_desc({ title: data.meta.title })}
	translations={data.translations}
	contentLocale={data.contentLocale}
/>

<div class="mx-auto min-h-[65vh] max-w-[1408px] px-5 pt-10 pb-24 desk:pt-14 desk:pb-32">
	<!-- 三栏各自指定列位置，不靠自动放置：两栏时右栏藏起来，否则它会被挤到下一行压在左栏上 -->
	<div class="docs-grid">
		<!-- 左：文档目录树。sticky 且自己滚动，与正文互不牵连；窄屏时只横排分组，当前页所在的分组标青 -->
		<nav
			aria-label={m.docs_nav_label()}
			class="border-b border-line pb-6 wide:sticky wide:top-[92px] wide:col-start-1 wide:row-start-1 wide:max-h-[calc(100vh-120px)] wide:self-start wide:overflow-y-auto wide:border-0 wide:pr-2"
		>
			<a
				class="mb-4 block text-[17px] font-bold wide:px-2.5 {data.slug === ''
					? 'text-teal'
					: 'text-ink hover:text-teal'}"
				href={href('')}
				aria-current={data.slug === '' ? 'page' : undefined}>{m.docs_title()}</a
			>
			<DocSearch onjump={() => window.setTimeout(applySearchHighlight, 60)} />
			<ul class="flex flex-wrap gap-x-6 gap-y-2 wide:flex-col wide:gap-y-4">
				{#each data.navigation as group (group.slug)}
					{@const open = isOpen(group.slug)}
					<li>
						<div class="flex items-center justify-between gap-2 wide:pl-2.5">
							<a
								class="text-[15px] font-semibold {data.slug === group.slug
									? 'text-teal'
									: group.pages.some((page) => page.slug === data.slug)
										? 'max-wide:text-teal text-ink hover:text-teal'
										: 'text-ink hover:text-teal'}"
								href={href(group.slug)}
								aria-current={data.slug === group.slug ? 'page' : undefined}>{group.title}</a
							>
							<button
								class="hidden size-6 place-items-center rounded-full text-ink/40 hover:bg-band hover:text-ink wide:grid"
								aria-expanded={open}
								aria-label="{open ? m.docs_collapse() : m.docs_expand()} {group.title}"
								onclick={() => toggle(group.slug)}
							>
								<CaretRightIcon
									size={11}
									weight="bold"
									class="transition-transform {open ? 'rotate-90' : ''}"
								/>
							</button>
						</div>
						{#if open}
							<ul class="mt-1.5 ml-2.5 hidden flex-col gap-0.5 wide:flex">
								{#each group.pages as page (page.slug)}
									{@const current = data.slug === page.slug}
									<li>
										<a
											class="block rounded-[8px] px-2.5 py-[5px] text-[14px] leading-[1.45] transition-colors {current
												? 'bg-band font-medium text-ink'
												: 'text-muted hover:text-ink'}"
											href={href(page.slug)}
											aria-current={current ? 'page' : undefined}>{page.title}</a
										>
									</li>
								{/each}
							</ul>
						{/if}
					</li>
				{/each}
			</ul>
		</nav>

		<!-- 中：正文。只画页名，不画上面的分组名（侧栏已经高亮） -->
		<article
			class="max-w-[800px] min-w-0 wide:col-start-2 wide:row-start-1"
			lang={data.contentLocale}
		>
			{#if data.contentLocale !== getLocale()}
				<!-- 这一页还没有当前语言的译本，正文是替补的英文版或中文原文 -->
				<p
					class="mb-6 rounded-[12px] bg-band px-4 py-3 text-[14px] leading-[1.6] text-muted"
					lang={getLocale()}
				>
					{data.contentLocale === 'en' ? m.docs_untranslated_en() : m.docs_untranslated()}
				</p>
			{/if}
			<header class="border-b border-line pb-8">
				<h1 class="text-[34px] leading-[1.15] font-bold tracking-[-.015em] desk:text-[44px]">
					{data.meta.title}
				</h1>
				{#if data.meta.description}
					<p class="mt-4 text-[19px] leading-[1.6] text-muted">{data.meta.description}</p>
				{/if}
			</header>

			<div bind:this={docEl} class="doc pt-8">
				<!-- eslint-disable-next-line svelte/no-at-html-tags -- 正文是主仓库 docs/user 的 Markdown 在构建时渲染的，不含用户输入 -->
				{@html data.html}

				{#if data.children.length}
					<ul class="not-doc mt-4 grid gap-4 desk:grid-cols-2">
						{#each data.children as child (child.slug)}
							<li>
								<a
									class="group flex h-full flex-col rounded-[18px] bg-band px-6 py-5 transition-colors hover:bg-[#ececf0]"
									href={href(child.slug)}
								>
									<strong class="text-[17px] font-semibold text-ink">{child.title}</strong>
									{#if child.description}
										<span class="mt-1.5 block text-[14px] leading-[1.65] text-muted"
											>{child.description}</span
										>
									{/if}
									<CaretRightIcon
										size={14}
										class="mt-3 text-teal transition-transform group-hover:translate-x-0.5"
									/>
								</a>
							</li>
						{/each}
					</ul>
				{/if}
			</div>

			<!-- 上一页 / 下一页 -->
			<nav
				aria-label={m.docs_pager_label()}
				class="mt-16 grid gap-4 border-t border-line pt-8 desk:grid-cols-2"
			>
				{#if data.previous}
					<a class="group flex flex-col items-start gap-1" href={href(data.previous.slug)}>
						<span class="inline-flex items-center gap-1 text-[13px] text-muted"
							><ArrowLeftIcon size={13} />{m.docs_previous()}</span
						>
						<span class="text-[17px] font-semibold text-teal group-hover:underline"
							>{data.previous.title}</span
						>
					</a>
				{:else}
					<span></span>
				{/if}
				{#if data.next}
					<a
						class="group flex flex-col items-start gap-1 desk:items-end desk:text-right"
						href={href(data.next.slug)}
					>
						<span class="inline-flex items-center gap-1 text-[13px] text-muted"
							>{m.docs_next()}<ArrowRightIcon size={13} /></span
						>
						<span class="text-[17px] font-semibold text-teal group-hover:underline"
							>{data.next.title}</span
						>
					</a>
				{/if}
			</nav>
		</article>

		<!-- 右：本页的二级标题，随滚动高亮；只在最宽一档出现 -->
		{#if data.toc.length}
			<nav
				aria-label={m.docs_toc_label()}
				class="hidden max:sticky max:top-[92px] max:col-start-3 max:row-start-1 max:block max:self-start"
			>
				<span class="mb-3 block text-[13px] font-semibold text-ink/55">{m.docs_on_this_page()}</span
				>
				<ul class="flex flex-col border-l border-line text-[13px]">
					{#each data.toc as entry (entry.id)}
						{@const current = active === entry.id}
						<li>
							<a
								class="-ml-px block border-l-2 py-[5px] pl-3.5 leading-[1.45] transition-colors {current
									? 'border-teal font-medium text-ink'
									: 'border-transparent text-muted hover:text-ink'}"
								href="#{entry.id}"
								aria-current={current ? 'location' : undefined}
							>
								{entry.text}
							</a>
						</li>
					{/each}
				</ul>
			</nav>
		{/if}
	</div>
</div>

<style>
	/*
	 * 列宽写在这里而不用 wide: / max: 两个前缀：生成的 CSS 里 max: 排在 wide: 前面，两栏的列宽会盖掉三栏。
	 * 最宽一档正好是 左栏 240 + 正文 800 + 右栏 200 + 两道间距 64 + 左右边距 20 = 1408，再宽就在网页两侧留白；导航栏与页脚全站统一 1120，不跟着放宽。
	 */
	.docs-grid {
		display: grid;
		gap: 40px;
	}
	@media (width >= 981px) {
		.docs-grid {
			grid-template-columns: 240px minmax(0, 1fr);
		}
	}
	@media (width >= 1281px) {
		.docs-grid {
			grid-template-columns: 240px minmax(0, 1fr) 200px;
			gap: 64px;
		}
	}
</style>

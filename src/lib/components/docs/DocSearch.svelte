<script lang="ts" module>
	import type { SearchDoc } from '$lib/docs/search-types';

	/** 按语言缓存已拉取的文档搜索索引，同一会话内只请求一次 */
	const indexCache: Record<string, SearchDoc[] | undefined> = {};
</script>

<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import ArrowElbowDownLeftIcon from 'phosphor-svelte/lib/ArrowElbowDownLeftIcon';
	import FileTextIcon from 'phosphor-svelte/lib/FileTextIcon';
	import HashIcon from 'phosphor-svelte/lib/HashIcon';
	import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlassIcon';
	import XIcon from 'phosphor-svelte/lib/XIcon';
	import {
		highlightSegments,
		searchDocs,
		tokenizeQuery,
		type SearchHit
	} from '$lib/docs/search-types';
	import { queueSearchJump } from '$lib/docs/search-highlight';
	import { localized } from '$lib/i18n';
	import { m } from '$lib/paraglide/messages';
	import { getLocale } from '$lib/paraglide/runtime';

	let { onjump }: { onjump?: () => void } = $props();

	let open = $state(false);
	let query = $state('');
	let loading = $state(false);
	let failed = $state(false);
	let docs = $derived<SearchDoc[] | null>(indexCache[getLocale()] ?? null);
	let selected = $derived.by(() => {
		void query;
		return 0;
	});
	let isMac = $state(true);

	let inputEl = $state<HTMLInputElement | null>(null);
	let listEl = $state<HTMLUListElement | null>(null);

	const results = $derived<SearchHit[]>(docs && query.trim() ? searchDocs(docs, query) : []);

	/** 站内文档页地址，带语言前缀与可选章节锚点 */
	function hitHref(hit: SearchHit): string {
		const base = localized(resolve('/docs/[...path]', { path: hit.slug }));
		return hit.sectionId ? `${base}#${encodeURIComponent(hit.sectionId)}` : base;
	}

	async function ensureIndex() {
		const locale = getLocale();
		const cached = indexCache[locale];
		if (cached) {
			docs = cached;
			failed = false;
			return;
		}
		loading = true;
		failed = false;
		try {
			const res = await fetch(`/docs/search/${locale}.json`);
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			const loaded = (await res.json()) as SearchDoc[];
			indexCache[locale] = loaded;
			docs = loaded;
		} catch {
			failed = true;
		} finally {
			loading = false;
		}
	}

	async function openModal() {
		open = true;
		selected = 0;
		void ensureIndex();
		await tick();
		inputEl?.focus();
		inputEl?.select();
	}

	function closeModal() {
		open = false;
	}

	function prepareJump(hit: SearchHit) {
		queueSearchJump({
			slug: hit.slug,
			sectionId: hit.sectionId,
			terms: tokenizeQuery(query)
		});
		open = false;
		onjump?.();
	}

	async function navigateTo(hit: SearchHit) {
		const target = hitHref(hit);
		prepareJump(hit);
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- target 已由 localized(resolve(...)) 生成
		await goto(target);
	}

	// 检测平台以显示 ⌘K 或 Ctrl K（挂载后更新，避免 SSR 水合不一致）
	onMount(() => {
		isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
	});

	// 键盘切换结果时滚进视野
	$effect(() => {
		if (!open || !listEl) return;
		const item = listEl.querySelector<HTMLElement>(`[data-idx="${selected}"]`);
		item?.scrollIntoView({ block: 'nearest' });
	});

	// 弹窗打开时锁住背景滚动
	$effect(() => {
		if (!open) return;
		const previous = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = previous;
		};
	});

	// 全局快捷键：⌘K / Ctrl+K 或 / 打开搜索，Esc 关闭
	$effect(() => {
		const onKeydown = (event: KeyboardEvent) => {
			if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
				event.preventDefault();
				if (open) closeModal();
				else void openModal();
				return;
			}
			if (!open && event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey) {
				const target = event.target as HTMLElement | null;
				const editable =
					target &&
					(target.tagName === 'INPUT' ||
						target.tagName === 'TEXTAREA' ||
						target.tagName === 'SELECT' ||
						target.isContentEditable);
				if (!editable) {
					event.preventDefault();
					void openModal();
				}
				return;
			}
			if (open && event.key === 'Escape') {
				event.preventDefault();
				closeModal();
			}
		};
		window.addEventListener('keydown', onKeydown);
		return () => window.removeEventListener('keydown', onKeydown);
	});

	function onInputKeydown(event: KeyboardEvent) {
		if (!results.length) return;
		if (event.key === 'ArrowDown') {
			event.preventDefault();
			selected = (selected + 1) % results.length;
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			selected = (selected - 1 + results.length) % results.length;
		} else if (event.key === 'Enter') {
			event.preventDefault();
			const hit = results[selected];
			if (hit) void navigateTo(hit);
		}
	}
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- 站内链接经 localized(resolve(...)) 生成 -->

<button
	type="button"
	class="mb-5 flex w-full max-w-[320px] items-center justify-between gap-2 rounded-[10px] border border-line bg-band/70 px-3 py-2 text-[13.5px] text-muted transition-colors hover:border-ink/20 hover:bg-band hover:text-ink wide:max-w-none"
	onclick={() => void openModal()}
	aria-label={m.docs_search_button()}
>
	<span class="inline-flex min-w-0 items-center gap-2">
		<MagnifyingGlassIcon size={15} class="shrink-0 text-ink/50" />
		<span class="truncate">{m.docs_search_button()}</span>
	</span>
	<span
		class="hidden shrink-0 rounded-[5px] border border-line bg-white px-1.5 py-0.5 text-[11px] leading-none font-medium text-muted wide:inline-block"
		aria-hidden="true"
	>
		{isMac ? '⌘K' : 'Ctrl K'}
	</span>
</button>

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-start justify-center bg-black/35 px-4 pt-[10vh] backdrop-blur-[2px] desk:pt-[12vh]"
		role="dialog"
		aria-modal="true"
		aria-label={m.docs_search_button()}
	>
		<!-- 点遮罩空白处关闭 -->
		<button
			type="button"
			class="fixed inset-0 -z-1 cursor-default"
			aria-label={m.docs_search_close()}
			tabindex="-1"
			onclick={closeModal}
		></button>

		<div
			class="flex max-h-[74vh] w-full max-w-[600px] flex-col overflow-hidden rounded-[22px] border border-black/10 bg-white shadow-[0_24px_70px_#0000002e]"
		>
			<!-- 顶部输入框 -->
			<div class="flex items-center gap-3 border-b border-line px-4 py-3.5">
				<MagnifyingGlassIcon size={19} class="shrink-0 text-ink/50" />
				<input
					bind:this={inputEl}
					bind:value={query}
					type="search"
					class="w-full min-w-0 bg-transparent text-[16px] text-ink outline-none placeholder:text-muted/75 focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
					placeholder={m.docs_search_placeholder()}
					autocomplete="off"
					spellcheck="false"
					onkeydown={onInputKeydown}
				/>
				{#if query}
					<button
						type="button"
						class="grid size-7 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-band hover:text-ink"
						aria-label={m.docs_search_clear()}
						onclick={() => {
							query = '';
							inputEl?.focus();
						}}
					>
						<XIcon size={15} />
					</button>
				{/if}
				<button
					type="button"
					class="shrink-0 rounded-[7px] border border-line bg-band/70 px-2 py-1 text-[11px] font-medium text-muted transition-colors hover:text-ink"
					onclick={closeModal}
				>
					Esc
				</button>
			</div>

			<!-- 结果列表 -->
			<div class="min-h-0 flex-1 overflow-y-auto p-2">
				{#if loading && !docs}
					<p class="px-4 py-10 text-center text-[14px] text-muted">{m.docs_search_loading()}</p>
				{:else if failed}
					<p class="px-4 py-10 text-center text-[14px] text-muted">{m.docs_search_error()}</p>
				{:else if !query.trim()}
					<p class="px-4 py-10 text-center text-[14px] leading-[1.65] text-muted">
						{m.docs_search_empty()}
					</p>
				{:else if !results.length}
					<p class="px-4 py-10 text-center text-[14px] text-muted">
						{m.docs_search_no_results({ query: query.trim() })}
					</p>
				{:else}
					<p class="px-3 pt-1.5 pb-1 text-[12px] text-muted">
						{m.docs_search_results_count({ count: results.length })}
					</p>
					<ul bind:this={listEl} class="flex flex-col gap-1" role="listbox">
						{#each results as hit, idx (`${hit.slug}#${hit.sectionId}`)}
							{@const active = idx === selected}
							<li data-idx={idx} role="option" aria-selected={active}>
								<a
									class="flex items-start gap-3 rounded-[14px] px-3.5 py-2.5 transition-colors {active
										? 'bg-band text-ink'
										: 'text-ink/90 hover:bg-band/60'}"
									href={hitHref(hit)}
									onmouseenter={() => (selected = idx)}
									onclick={() => prepareJump(hit)}
								>
									<span class="mt-0.5 shrink-0 text-teal">
										{#if hit.heading}
											<HashIcon size={16} />
										{:else}
											<FileTextIcon size={16} />
										{/if}
									</span>

									<span class="min-w-0 flex-1">
										<span class="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[14.5px]">
											{#if hit.group}
												<span class="text-[12.5px] text-muted">{hit.group}</span>
												<span class="text-[12px] text-muted/60" aria-hidden="true">/</span>
											{/if}
											<span class="font-semibold text-ink">
												{#each highlightSegments(hit.title, query) as seg, sIdx (sIdx)}
													{#if seg.match}
														<mark class="rounded bg-teal/15 px-0.5 text-teal-dark">{seg.text}</mark>
													{:else}
														{seg.text}
													{/if}
												{/each}
											</span>
											{#if hit.heading}
												<span class="text-[12px] text-muted/60" aria-hidden="true">·</span>
												<span class="text-[13px] font-medium text-teal-dark">
													{#each highlightSegments(hit.heading, query) as seg, sIdx (sIdx)}
														{#if seg.match}
															<mark class="rounded bg-teal/15 px-0.5 text-teal-dark"
																>{seg.text}</mark
															>
														{:else}
															{seg.text}
														{/if}
													{/each}
												</span>
											{/if}
										</span>

										{#if hit.snippet}
											<span class="mt-1 line-clamp-2 block text-[13px] leading-[1.55] text-muted">
												{#each highlightSegments(hit.snippet, query) as seg, sIdx (sIdx)}
													{#if seg.match}
														<mark class="rounded bg-teal/15 px-0.5 font-medium text-teal-dark"
															>{seg.text}</mark
														>
													{:else}
														{seg.text}
													{/if}
												{/each}
											</span>
										{/if}
									</span>

									{#if active}
										<ArrowElbowDownLeftIcon size={15} class="mt-1 shrink-0 text-muted" />
									{/if}
								</a>
							</li>
						{/each}
					</ul>
				{/if}
			</div>

			<!-- 底部快捷键提示 -->
			<div
				class="hidden items-center justify-between border-t border-line bg-band/45 px-4 py-2 text-[12px] text-muted desk:flex"
			>
				<div class="flex items-center gap-4">
					<span class="inline-flex items-center gap-1.5">
						<kbd>↑</kbd><kbd>↓</kbd>
						{m.docs_search_hint_nav()}
					</span>
					<span class="inline-flex items-center gap-1.5">
						<kbd>↩</kbd>
						{m.docs_search_hint_open()}
					</span>
					<span class="inline-flex items-center gap-1.5">
						<kbd>Esc</kbd>
						{m.docs_search_hint_close()}
					</span>
				</div>
				<span>{isMac ? '⌘K' : 'Ctrl K'} / /</span>
			</div>
		</div>
	</div>
{/if}

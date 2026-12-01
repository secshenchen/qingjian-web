<script lang="ts">
	import Contributors from '$lib/components/Contributors.svelte';
	import { renderInline } from '$lib/docs/render';
	import { m } from '$lib/paraglide/messages';
	import { getLocale } from '$lib/paraglide/runtime';
	import { renderNote, splitContributors } from '$lib/releases';

	/** 一版的更新日志：逐条列出，「本版社区贡献」那一行摘出来画成头像 */
	let { notes, class: className = '' }: { notes: string[]; class?: string } = $props();

	const split = $derived(splitContributors(notes));
	/** 更新日志来自主仓库的 CHANGELOG，只有中文；其他语言的页面在日志上方说一句 */
	const notesInChinese = getLocale() !== 'zh-Hans';
</script>

<div class={className}>
	{#if notesInChinese}
		<p class="mb-3 text-[13px] text-muted">{m.dl_notes_chinese()}</p>
	{/if}
	<ul class="flex flex-col gap-2.5" lang="zh-Hans">
		{#each split.notes as note (note)}
			<li class="flex gap-3 text-[15px] leading-[1.7] text-ink/85">
				<span class="mt-[11px] size-[5px] shrink-0 rounded-full bg-teal"></span>
				<!-- eslint-disable-next-line svelte/no-at-html-tags -- 更新日志来自我们自己发版时生成的 releases.json，渲染时已转义 -->
				<span>{@html renderNote(note, renderInline)}</span>
			</li>
		{/each}
	</ul>
	{#if split.contributors.length > 0}
		<Contributors contributors={split.contributors} class="mt-5" />
	{/if}
</div>

<style>
	/* 更新日志里的输入示例，与文档页的行内代码同一套样子 */
	li :global(code) {
		padding: 1px 6px;
		border-radius: 4px;
		background: var(--color-band);
		font-size: 0.92em;
		color: var(--color-ink);
	}
</style>

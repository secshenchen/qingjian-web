<script lang="ts">
	import Contributors from '$lib/components/Contributors.svelte';
	import PlatformLogo from '$lib/components/PlatformLogo.svelte';
	import { renderInline } from '$lib/docs/render';
	import { m } from '$lib/paraglide/messages';
	import { getLocale } from '$lib/paraglide/runtime';
	import { groupNotes } from '$lib/release-notes';
	import { platforms, renderNote } from '$lib/releases';

	/** 下载页详细介绍的一版：重点做成卡片，其余按新功能、各平台、修复、已知问题分块列出 */
	let { notes }: { notes: string[] } = $props();

	const grouped = $derived(groupNotes(notes));
	const platformNotes = $derived(
		platforms
			.map((platform) => ({ platform, notes: grouped.platforms[platform.id] }))
			.filter((entry) => entry.notes.length > 0)
	);
	/** 更新日志来自主仓库的 CHANGELOG，只有中文；其他语言的页面在日志上方说一句 */
	const notesInChinese = getLocale() !== 'zh-Hans';
	const render = (note: string) => renderNote(note, renderInline);
</script>

{#snippet list(items: string[])}
	<ul class="flex flex-col gap-3" lang="zh-Hans">
		{#each items as note (note)}
			<li class="flex gap-3 text-[15px] leading-[1.7] text-ink/85">
				<span class="mt-[11px] size-[5px] shrink-0 rounded-full bg-teal"></span>
				<!-- eslint-disable-next-line svelte/no-at-html-tags -- 更新日志来自我们自己发版时生成的 releases.json，渲染时已转义 -->
				<span>{@html render(note)}</span>
			</li>
		{/each}
	</ul>
{/snippet}

{#if notesInChinese}
	<p class="mb-8 text-center text-[13px] text-muted">{m.dl_notes_chinese()}</p>
{/if}

<div class="notes flex flex-col gap-16">
	{#if grouped.highlights.length > 0}
		<div class="grid gap-4 wide:grid-cols-2">
			{#each grouped.highlights as item (item.title)}
				<article class="rounded-[24px] bg-band p-8" lang="zh-Hans">
					<p class="text-[13px] font-semibold text-teal">
						{m.dl_highlights()}{#if item.scope}<span class="ml-2 font-normal text-muted"
								>{item.scope}</span
							>{/if}
					</p>
					<h3 class="mt-2 text-[22px] leading-[1.35] font-semibold">{item.title}</h3>
					{#if item.body}
						<!-- eslint-disable-next-line svelte/no-at-html-tags -- 同上，来自 releases.json -->
						<p class="mt-3 text-[15px] leading-[1.75] text-muted">{@html render(item.body)}</p>
					{/if}
				</article>
			{/each}
		</div>
	{/if}

	{#if grouped.improvements.length > 0}
		<div>
			<h3 class="mb-6 text-[24px] font-semibold">{m.dl_improvements()}</h3>
			{@render list(grouped.improvements)}
		</div>
	{/if}

	{#if platformNotes.length > 0}
		<div>
			<h3 class="mb-6 text-[24px] font-semibold">{m.dl_platform_notes()}</h3>
			<div class="grid gap-x-10 gap-y-10 desk:grid-cols-2">
				{#each platformNotes as { platform, notes: items } (platform.id)}
					<div>
						<p class="mb-4 flex items-center gap-2.5 text-[17px] font-semibold">
							<PlatformLogo id={platform.id} size={20} />{platform.name}
						</p>
						{@render list(items)}
					</div>
				{/each}
			</div>
		</div>
	{/if}

	{#if grouped.fixes.length > 0}
		<div>
			<h3 class="mb-6 text-[24px] font-semibold">{m.dl_fixes()}</h3>
			{@render list(grouped.fixes)}
		</div>
	{/if}

	{#if grouped.known.length > 0}
		<div>
			<h3 class="mb-6 text-[24px] font-semibold">{m.dl_known()}</h3>
			{@render list(grouped.known)}
		</div>
	{/if}

	{#if grouped.contributors.length > 0}
		<Contributors contributors={grouped.contributors} />
	{/if}
</div>

<style>
	/* 更新日志里的输入示例，与文档页的行内代码同一套样子 */
	.notes :global(code) {
		padding: 1px 6px;
		border-radius: 4px;
		background: var(--color-band);
		font-size: 0.92em;
		color: var(--color-ink);
	}
	.notes article :global(code) {
		background: #fff;
	}
</style>

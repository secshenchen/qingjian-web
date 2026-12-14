<script lang="ts">
	import { resolve } from '$app/paths';
	import ArrowSquareOutIcon from 'phosphor-svelte/lib/ArrowSquareOutIcon';
	import CaretLeftIcon from 'phosphor-svelte/lib/CaretLeftIcon';
	import DownloadSimpleIcon from 'phosphor-svelte/lib/DownloadSimpleIcon';
	import Button from '$lib/components/Button.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { localized } from '$lib/i18n';
	import { m } from '$lib/paraglide/messages';
	import { appearanceLabel, screenshotGroups } from '$lib/themes';
	import '$lib/docs/doc.css';

	let { data } = $props();
	const theme = $derived(data.theme);
	const groups = $derived(screenshotGroups(theme.screenshots));
	const hasDark = $derived(groups.some((group) => group.dark));

	let dark = $state(false);
	/** 当前外观下逐张显示；某个显示面缺这种外观的图时用另一张顶上 */
	const shown = $derived(
		groups.map((group) => {
			const shot = dark ? (group.dark ?? group.light) : (group.light ?? group.dark);
			return { group, shot: shot!, isDark: shot === group.dark };
		})
	);
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- 站内链接经 localized()：先 resolve()，再加语言前缀 -->

<Seo
	title={m.theme_seo_title({ name: theme.name })}
	description={m.theme_seo_desc({ description: theme.description, author: theme.author })}
	image={theme.cover ?? undefined}
/>

<div class="mx-auto min-h-[65vh] max-w-[1120px] px-5 pt-10 pb-24 desk:pt-14 desk:pb-32">
	<a
		href={localized(resolve('/themes'))}
		class="inline-flex items-center gap-1 text-[15px] text-teal hover:underline"
		><CaretLeftIcon size={14} />{m.theme_back()}</a
	>

	<!-- 主题名与介绍是作者写的，原样显示 -->
	<header class="mt-6 border-b border-line pb-8" lang="zh-Hans">
		<div class="flex flex-wrap items-center gap-3">
			<h1 class="text-[34px] leading-[1.15] font-bold tracking-[-.015em] desk:text-[44px]">
				{theme.name}
			</h1>
			{#if theme.example}
				<span class="rounded-full bg-band px-3 py-1 text-[13px] font-medium text-teal"
					>{m.themes_builtin()}</span
				>
			{/if}
		</div>
		<p class="mt-4 text-[19px] leading-[1.6] text-muted">{theme.description}</p>
	</header>

	<div class="mt-10 grid gap-10 desk:grid-cols-[minmax(0,1fr)_300px]">
		<div class="min-w-0">
			{#if hasDark}
				<div class="mb-4 flex justify-end">
					<div
						class="flex gap-1 rounded-full bg-band p-1"
						role="group"
						aria-label={m.theme_appearance()}
					>
						{#each [false, true] as value (value)}
							<button
								type="button"
								aria-pressed={dark === value}
								class="rounded-full px-3.5 py-1 text-[13px] transition-colors {dark === value
									? 'bg-white text-ink shadow-sm'
									: 'text-muted hover:text-ink'}"
								onclick={() => (dark = value)}
							>
								{value ? m.shot_dark() : m.shot_light()}
							</button>
						{/each}
					</div>
				</div>
			{/if}
			<div class="grid gap-5">
				{#each shown as { group, shot, isDark } (group.id)}
					<figure
						class="rounded-[22px] p-6 transition-colors desk:p-10 {isDark
							? 'bg-[#26282a]'
							: 'bg-band'}"
					>
						<img
							src={shot.src}
							alt="{theme.name} · {group.label}"
							class="mx-auto max-h-[520px] w-auto max-w-full"
						/>
						<figcaption
							class="mt-4 text-center text-[13px] {isDark ? 'text-white/60' : 'text-muted'}"
						>
							{group.label}
						</figcaption>
					</figure>
				{/each}
			</div>

			{#if data.html}
				<div class="doc mt-12 border-t border-line pt-10">
					<!-- eslint-disable-next-line svelte/no-at-html-tags -- 主题仓库的 README，构建时渲染 -->
					{@html data.html}
				</div>
			{/if}
		</div>

		<aside class="desk:sticky desk:top-[92px] desk:self-start">
			<div class="rounded-[22px] bg-band p-7">
				{#if theme.download}
					<Button href={theme.download} download={`${theme.id}.qjt`} class="w-full">
						<DownloadSimpleIcon size={17} />
						{m.theme_download()}
					</Button>
					<p class="mt-4 text-[13px] leading-[1.7] text-muted">
						{m.theme_install_qjt()}
					</p>
				{:else}
					<p class="text-[14px] leading-[1.7] text-muted">
						{m.theme_builtin_note({ name: theme.name })}
					</p>
				{/if}

				<dl
					class="mt-6 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2.5 border-t border-black/8 pt-6 text-[14px]"
				>
					<dt class="text-muted">{m.theme_author()}</dt>
					<dd>{theme.author}</dd>
					<dt class="text-muted">{m.theme_version()}</dt>
					<dd>{theme.version}</dd>
					{#if theme.minQingjian}
						<dt class="text-muted">{m.theme_requires()}</dt>
						<dd>{m.theme_requires_value({ version: theme.minQingjian })}</dd>
					{/if}
					<dt class="text-muted">{m.theme_appearance()}</dt>
					<dd>{appearanceLabel(theme.appearance)}</dd>
					<dt class="text-muted">{m.theme_license()}</dt>
					<dd>{theme.license}</dd>
				</dl>

				{#if theme.tags.length}
					<ul class="mt-5 flex flex-wrap gap-1.5">
						{#each theme.tags as tag (tag)}
							<li class="rounded-full bg-white px-3 py-1 text-[12px] text-muted">
								{tag}
							</li>
						{/each}
					</ul>
				{/if}

				<a
					href={theme.source}
					target="_blank"
					rel="noopener"
					class="mt-6 inline-flex items-center gap-1 text-[15px] text-teal hover:underline"
					>{m.theme_source()}<ArrowSquareOutIcon size={14} /></a
				>
			</div>
		</aside>
	</div>
</div>

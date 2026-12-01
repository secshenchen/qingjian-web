<script lang="ts">
	import { resolve } from '$app/paths';
	import ArrowSquareOutIcon from 'phosphor-svelte/lib/ArrowSquareOutIcon';
	import CaretLeftIcon from 'phosphor-svelte/lib/CaretLeftIcon';
	import DownloadSimpleIcon from 'phosphor-svelte/lib/DownloadSimpleIcon';
	import Button from '$lib/components/Button.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { localized } from '$lib/i18n';
	import { m } from '$lib/paraglide/messages';
	import { appearanceLabel, screenshotLabel } from '$lib/themes';
	import '$lib/docs/doc.css';

	let { data } = $props();
	const theme = $derived(data.theme);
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
			<div class="grid gap-5">
				{#each theme.screenshots as shot (shot.name)}
					<figure class="rounded-[22px] bg-band p-6 desk:p-10">
						<img
							src={shot.src}
							alt="{theme.name} · {screenshotLabel(shot.name)}"
							class="mx-auto max-h-[520px] w-auto max-w-full rounded-[12px]"
						/>
						<figcaption class="mt-4 text-center text-[13px] text-muted">
							{screenshotLabel(shot.name)}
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
					<Button href={theme.download} download class="w-full">
						<DownloadSimpleIcon size={17} />
						{m.theme_download()}
					</Button>
					<p class="mt-4 text-[13px] leading-[1.7] text-muted">
						{m.theme_install_a()} <code>{theme.id}</code>
						{m.theme_install_b()} <code>themes</code>
						{m.theme_install_c()}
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

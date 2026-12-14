<script lang="ts">
	import { resolve } from '$app/paths';
	import ArrowSquareOutIcon from 'phosphor-svelte/lib/ArrowSquareOutIcon';
	import CaretRightIcon from 'phosphor-svelte/lib/CaretRightIcon';
	import Seo from '$lib/components/Seo.svelte';
	import { localized } from '$lib/i18n';
	import { m } from '$lib/paraglide/messages';
	import { needsUnreleased, themes } from '$lib/themes';

	const CONTRIBUTE = 'https://github.com/qingjian-team/qingjian-themes#提交主题';
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- 站内链接经 localized()：先 resolve()，再加语言前缀 -->

<Seo title={m.themes_seo_title()} description={m.themes_seo_desc()} />

<section class="px-5 pt-16 pb-14 text-center desk:pt-24 desk:pb-20">
	<h1 class="text-[40px] leading-[1.1] font-bold tracking-[-.02em] desk:text-[64px]">
		{m.themes_title()}
	</h1>
	<p class="mx-auto mt-5 max-w-[36em] text-[17px] leading-[1.7] text-balance text-muted">
		{m.themes_desc()}
	</p>
</section>

<section class="px-5 pb-24 desk:pb-32">
	<div class="mx-auto max-w-[1120px]">
		{#if themes.length}
			<ul class="grid gap-5 desk:grid-cols-2">
				{#each themes as theme (theme.id)}
					<li>
						<a
							href={localized(resolve('/themes/[id]', { id: theme.id }))}
							class="group block h-full overflow-hidden rounded-[22px] bg-band"
						>
							<div class="aspect-[1200/630] overflow-hidden">
								{#if theme.cover}
									<img
										src={theme.cover}
										alt={m.themes_cover_alt({ name: theme.name })}
										loading="lazy"
										class="size-full object-cover transition duration-500 group-hover:scale-[1.03]"
									/>
								{/if}
							</div>
							<!-- 主题名与介绍是作者写的，原样显示 -->
							<div class="px-7 pt-6 pb-7" lang="zh-Hans">
								<div class="flex items-center gap-2.5">
									<h2 class="text-[21px] leading-[1.35] font-semibold">{theme.name}</h2>
									{#if theme.example}
										<span
											class="rounded-full bg-white px-2.5 py-0.5 text-[12px] font-medium text-teal"
											>{m.themes_builtin()}</span
										>
									{:else if theme.minQingjian && needsUnreleased(theme)}
										<span
											class="rounded-full bg-white px-2.5 py-0.5 text-[12px] font-medium text-muted"
											>{m.themes_needs_version({ version: theme.minQingjian })}</span
										>
									{/if}
									<CaretRightIcon
										size={16}
										class="ml-auto shrink-0 text-teal transition-transform group-hover:translate-x-0.5"
									/>
								</div>
								<p class="mt-2 line-clamp-2 text-[15px] leading-[1.7] text-muted">
									{theme.description}
								</p>
								<p class="mt-3 text-[13px] text-muted">{theme.author}</p>
							</div>
						</a>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="text-center text-muted">{m.themes_empty()}</p>
		{/if}
	</div>
</section>

<section class="bg-band px-5 py-24 desk:py-32">
	<header class="mx-auto max-w-[44em] text-center text-balance">
		<h2 class="text-[34px] leading-[1.15] font-bold tracking-[-.01em] desk:text-[52px]">
			{m.themes_contribute_title()}
		</h2>
		<p class="mt-5 text-[17px] leading-[1.7] text-muted">
			{m.themes_contribute_a()}<a
				class="text-teal hover:underline"
				href={localized(resolve('/docs/[...path]', { path: 'advanced/custom-themes' }))}
				>{m.themes_contribute_link()}</a
			>{m.themes_contribute_b()}
		</p>
		<a
			href={CONTRIBUTE}
			target="_blank"
			rel="noopener"
			class="mt-4 inline-flex items-center gap-1 text-[17px] text-teal hover:underline"
			>{m.themes_contribute_guide()}<ArrowSquareOutIcon size={15} /></a
		>
	</header>
</section>

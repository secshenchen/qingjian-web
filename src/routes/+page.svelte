<script lang="ts">
	import { resolve } from '$app/paths';
	import ArrowDownIcon from 'phosphor-svelte/lib/ArrowDownIcon';
	import CaretRightIcon from 'phosphor-svelte/lib/CaretRightIcon';
	import Button from '$lib/components/Button.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import ClipboardSyncDemo from '$lib/components/home/ClipboardSyncDemo.svelte';
	import CorrectionDemo from '$lib/components/home/CorrectionDemo.svelte';
	import LearningDemo from '$lib/components/home/LearningDemo.svelte';
	import ModelBenchmarks from '$lib/components/home/ModelBenchmarks.svelte';
	import ModelDemo from '$lib/components/home/ModelDemo.svelte';
	import NativeDemo from '$lib/components/home/NativeDemo.svelte';
	import SchemeDemo from '$lib/components/home/SchemeDemo.svelte';
	import TranslationDemo from '$lib/components/home/TranslationDemo.svelte';
	import { localized } from '$lib/i18n';
	import { m } from '$lib/paraglide/messages';

	const strip = [
		m.home_strip_model,
		m.home_strip_correct,
		m.home_strip_schemes,
		m.home_strip_learn,
		m.home_strip_native,
		m.home_strip_private
	];

	/** 隐私一节的四个要点，出自隐私页 */
	const privacy = [
		m.home_privacy_account,
		m.home_privacy_telemetry,
		m.home_privacy_server,
		m.home_privacy_cloud
	];

	/** 生态一节右侧的三块 */
	const ecosystem = [
		{ title: m.home_more_dicts, desc: m.home_more_dicts_desc },
		{ title: m.home_more_themes, desc: m.home_more_themes_desc },
		{ title: m.home_more_tools, desc: m.home_more_tools_desc }
	];
</script>

<Seo description={m.home_seo_desc()} />

<section class="px-5 pt-16 pb-10 text-center desk:pt-24">
	<h1
		class="mx-auto text-[44px] leading-[1.08] font-bold tracking-[-.02em] desk:text-[80px] desk:leading-[1.05]"
	>
		{m.home_hero_title_1()}<br />{m.home_hero_title_2()}
	</h1>
	<p
		class="mx-auto mt-6 max-w-[34em] text-[17px] leading-[1.7] text-balance text-muted desk:text-[19px]"
	>
		{m.home_hero_intro()}
	</p>
	<div class="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
		<Button href={localized(resolve('/download'))}>
			{m.home_download()}
			<ArrowDownIcon size={17} />
		</Button>
		<Button variant="outline" href={localized(resolve('/docs'))}>
			{m.home_docs()}
			<CaretRightIcon size={15} />
		</Button>
	</div>
</section>

<section class="mx-auto max-w-[1120px] px-5">
	<CorrectionDemo />
	<p class="mx-auto mt-5 max-w-[46em] text-center text-[13px] leading-[1.7] text-muted">
		{m.home_demo_caption()}
	</p>
	<ul class="mt-12 flex flex-wrap justify-center gap-x-8 gap-y-3 text-[15px] text-ink/80">
		{#each strip as label (label)}
			<li>{label()}</li>
		{/each}
	</ul>
</section>

<section class="mt-24 bg-band px-5 py-24 desk:py-32">
	<div class="mx-auto max-w-[1120px]">
		<header class="mx-auto max-w-[44em] text-center text-balance">
			<p class="text-[17px] font-semibold text-teal">{m.home_schemes_kicker()}</p>
			<h2 class="mt-2 text-[34px] leading-[1.15] font-bold tracking-[-.01em] desk:text-[52px]">
				{m.home_schemes_title()}
			</h2>
			<p class="mt-5 text-[17px] leading-[1.7] text-muted">{m.home_schemes_desc()}</p>
		</header>
		<div class="mt-16"><SchemeDemo /></div>
	</div>
</section>

<section class="px-5 py-24 desk:py-32">
	<div class="mx-auto max-w-[1120px]">
		<header class="mx-auto max-w-[44em] text-center text-balance">
			<p class="text-[17px] font-semibold text-teal">{m.home_model_kicker()}</p>
			<h2 class="mt-2 text-[34px] leading-[1.15] font-bold tracking-[-.01em] desk:text-[52px]">
				{m.home_model_title()}
			</h2>
			<p class="mt-5 text-[17px] leading-[1.7] text-muted">{m.home_model_desc()}</p>
			<div class="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
				<!-- eslint-disable svelte/no-navigation-without-resolve -- 站内链接经 localized()：先 resolve()，再加语言前缀 -->
				<a
					class="inline-flex items-center gap-1 text-[17px] text-teal hover:underline"
					href={localized(resolve('/docs/[...path]', { path: 'input/sentence' }))}
				>
					{m.home_model_guide()}<CaretRightIcon size={15} />
				</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- 外部链接 -->
				<a
					class="inline-flex items-center gap-1 text-[17px] text-teal hover:underline"
					href="https://github.com/dd1000001000/zhiyi_ime"
					target="_blank"
					rel="noopener"
				>
					{m.home_model_partner()}<CaretRightIcon size={15} />
				</a>
			</div>
		</header>
		<div class="mt-16"><ModelDemo /></div>
		<ModelBenchmarks />
	</div>
</section>

<section class="bg-band px-5 py-24 desk:py-32">
	<div class="mx-auto max-w-[1120px]">
		<header class="mx-auto max-w-[44em] text-center text-balance">
			<p class="text-[17px] font-semibold text-teal">{m.home_learn_kicker()}</p>
			<h2 class="mt-2 text-[34px] leading-[1.15] font-bold tracking-[-.01em] desk:text-[52px]">
				{m.home_learn_title()}
			</h2>
			<p class="mt-5 text-[17px] leading-[1.7] text-muted">{m.home_learn_desc()}</p>
		</header>
		<div class="mt-16"><LearningDemo /></div>
	</div>
</section>

<section class="px-5 py-24 desk:py-32">
	<div class="mx-auto max-w-[1120px]">
		<header class="mx-auto max-w-[44em] text-center text-balance">
			<p class="text-[17px] font-semibold text-teal">{m.home_privacy_kicker()}</p>
			<h2 class="mt-2 text-[34px] leading-[1.15] font-bold tracking-[-.01em] desk:text-[52px]">
				{m.home_privacy_title()}
			</h2>
			<p class="mt-5 text-[17px] leading-[1.7] text-muted">{m.home_privacy_desc()}</p>
			<!-- eslint-disable svelte/no-navigation-without-resolve -- 站内链接经 localized()：先 resolve()，再加语言前缀 -->
			<a
				class="mt-4 inline-flex items-center gap-1 text-[17px] text-teal hover:underline"
				href={localized(resolve('/privacy'))}
			>
				{m.home_privacy_more()}<CaretRightIcon size={15} />
			</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		</header>
		<ul class="mt-16 grid grid-cols-2 gap-4 wide:grid-cols-4">
			{#each privacy as label (label)}
				<li
					class="flex h-[140px] items-center justify-center rounded-[24px] bg-band px-4 text-center text-[20px] font-semibold desk:text-[24px]"
				>
					{label()}
				</li>
			{/each}
		</ul>
	</div>
</section>

<section class="bg-band px-5 py-24 desk:py-32">
	<div class="mx-auto max-w-[1120px]">
		<header class="mx-auto max-w-[44em] text-center text-balance">
			<p class="text-[17px] font-semibold text-teal">{m.home_native_kicker()}</p>
			<h2 class="mt-2 text-[34px] leading-[1.15] font-bold tracking-[-.01em] desk:text-[52px]">
				{m.home_native_title()}
			</h2>
			<p class="mt-5 text-[17px] leading-[1.7] text-muted">{m.home_native_desc()}</p>
		</header>
		<div class="mt-16"><NativeDemo /></div>
	</div>
</section>

<section class="px-5 py-24 desk:py-32">
	<div class="mx-auto max-w-[1120px]">
		<header class="mx-auto max-w-[44em] text-center text-balance">
			<p class="text-[17px] font-semibold text-teal">{m.home_sync_kicker()}</p>
			<h2 class="mt-2 text-[34px] leading-[1.15] font-bold tracking-[-.01em] desk:text-[52px]">
				{m.home_sync_title()}
			</h2>
			<p class="mt-5 text-[17px] leading-[1.7] text-muted">{m.home_sync_desc()}</p>
			<!-- eslint-disable svelte/no-navigation-without-resolve -- 站内链接经 localized()：先 resolve()，再加语言前缀 -->
			<a
				class="mt-4 inline-flex items-center gap-1 text-[17px] text-teal hover:underline"
				href={localized(resolve('/docs/[...path]', { path: 'personalize/clipboard-sync' }))}
			>
				{m.home_sync_more()}<CaretRightIcon size={15} />
			</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		</header>
		<div class="mt-16"><ClipboardSyncDemo /></div>
	</div>
</section>

<section class="bg-band px-5 py-24 desk:py-32">
	<div class="mx-auto max-w-[1120px]">
		<header class="mx-auto max-w-[44em] text-center text-balance">
			<p class="text-[17px] font-semibold text-teal">{m.home_more_kicker()}</p>
			<h2 class="mt-2 text-[34px] leading-[1.15] font-bold tracking-[-.01em] desk:text-[52px]">
				{m.home_more_title()}
			</h2>
			<p class="mt-5 text-[17px] leading-[1.7] text-muted">{m.home_more_desc()}</p>
		</header>
		<div class="mt-16 grid gap-4 wide:grid-cols-[3fr_2fr]">
			<div class="flex flex-col gap-4">
				<TranslationDemo />
				<div class="px-2">
					<h3 class="text-[20px] font-semibold">{m.home_more_translation()}</h3>
					<p class="mt-1 text-[15px] leading-[1.7] text-muted">{m.home_more_translation_desc()}</p>
				</div>
			</div>
			<ul class="grid gap-4">
				{#each ecosystem as item (item.title)}
					<li class="flex flex-col justify-center rounded-[24px] bg-white px-7 py-6">
						<h3 class="text-[20px] font-semibold">{item.title()}</h3>
						<p class="mt-1 text-[15px] leading-[1.7] text-muted">{item.desc()}</p>
					</li>
				{/each}
			</ul>
		</div>
	</div>
</section>

<!-- 收尾用白底，接在灰底的生态后面；页脚另有细线隔开 -->
<section class="px-5 py-24 text-center desk:py-32">
	<img src="/assets/logo.svg" alt="" class="mx-auto size-[72px] rounded-[17px]" />
	<h2 class="mt-6 text-[34px] font-bold tracking-[-.01em] desk:text-[52px]">
		{m.home_cta_title()}
	</h2>
	<p class="mt-3 text-[17px] text-muted">{m.home_cta_desc()}</p>
	<div class="mt-8 flex justify-center">
		<Button href={localized(resolve('/download'))}>
			{m.home_download()}
			<ArrowDownIcon size={17} />
		</Button>
	</div>
</section>

<script lang="ts">
	import { resolve } from '$app/paths';
	import CaretLeftIcon from 'phosphor-svelte/lib/CaretLeftIcon';
	import Seo from '$lib/components/Seo.svelte';
	import ReleaseList from '$lib/components/download/ReleaseList.svelte';
	import { localized } from '$lib/i18n';
	import { m } from '$lib/paraglide/messages';
	import { featuredGroup, pastGroups } from '$lib/releases';
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- 站内链接经 localized()：先 resolve()，再加语言前缀 -->

<Seo title={m.dl_releases_title()} description={m.dl_releases_seo_desc()} />

<section class="px-5 pt-16 pb-12 text-center desk:pt-24">
	<h1 class="text-[40px] leading-[1.1] font-bold tracking-[-.02em] desk:text-[64px]">
		{m.dl_releases_title()}
	</h1>
	<p class="mx-auto mt-5 max-w-[40em] text-[17px] leading-[1.7] text-balance text-muted">
		{m.dl_releases_page_desc({ version: featuredGroup.version })}
	</p>
	<a
		class="mt-5 inline-flex items-center gap-1 text-[17px] text-teal hover:underline"
		href={localized(resolve('/download'))}
	>
		<CaretLeftIcon size={15} />{m.dl_releases_back()}
	</a>
</section>

<section class="bg-band px-5 py-16 desk:py-24">
	<div class="mx-auto max-w-[960px]">
		<ReleaseList groups={pastGroups} />
	</div>
</section>

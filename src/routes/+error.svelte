<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import CaretRightIcon from 'phosphor-svelte/lib/CaretRightIcon';
	import Seo from '$lib/components/Seo.svelte';
	import { localized } from '$lib/i18n';
	import { m } from '$lib/paraglide/messages';
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- 站内链接经 localized()：先 resolve()，再加语言前缀 -->

<Seo title={m.err_not_found()} description={m.err_seo_desc()} />

<section class="min-h-[65vh] px-5 pt-24 pb-24 text-center desk:pt-32">
	<p class="text-[17px] font-semibold text-teal">{page.status}</p>
	<h1 class="mt-2 text-[40px] leading-[1.1] font-bold tracking-[-.02em] desk:text-[64px]">
		{page.status === 404 ? m.err_not_found() : m.err_generic()}
	</h1>
	<p class="mx-auto mt-5 max-w-[36em] text-[17px] leading-[1.7] text-balance text-muted">
		{m.err_desc()}
	</p>
	<a
		class="mt-6 inline-flex items-center gap-1 text-[17px] text-teal hover:underline"
		href={localized(resolve('/'))}>{m.err_back()}<CaretRightIcon size={15} /></a
	>
</section>

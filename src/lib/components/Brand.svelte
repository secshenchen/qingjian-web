<script lang="ts">
	import { resolve } from '$app/paths';
	import { localized } from '$lib/i18n';
	import { m } from '$lib/paraglide/messages';

	let { class: className = '' }: { class?: string } = $props();
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- 站内链接经 localized()：先 resolve()，再加语言前缀 -->

<a
	class="flex items-center gap-2 whitespace-nowrap {className}"
	href={localized(resolve('/'))}
	aria-label={m.brand_home_label()}
>
	<img class="size-[24px] rounded-[6px]" src="/assets/logo.svg" alt={m.brand_logo_alt()} />
	<strong class="text-[15px] font-semibold tracking-[.02em]">{m.brand_name()}</strong>
</a>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

	type Props = {
		children: Snippet;
		variant?: 'solid' | 'outline';
		class?: string;
	} & (({ href: string } & HTMLAnchorAttributes) | ({ href?: never } & HTMLButtonAttributes));

	let { children, variant = 'solid', class: className = '', href, ...rest }: Props = $props();

	const base =
		'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border text-[15px] font-medium transition-colors';
	const variants = {
		solid: 'border-teal bg-teal px-6 text-white hover:bg-teal-dark',
		outline: 'border-transparent bg-transparent px-4 text-teal hover:underline'
	};
</script>

{#if href}
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- href 由调用方 resolve() 后传入 -->
	<a {href} class="{base} {variants[variant]} {className}" {...rest as HTMLAnchorAttributes}>
		{@render children()}
	</a>
{:else}
	<button class="{base} {variants[variant]} {className}" {...rest as HTMLButtonAttributes}>
		{@render children()}
	</button>
{/if}

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

	type Props = {
		children: Snippet;
		variant?: 'solid' | 'outline';
		class?: string;
	} & (({ href: string } & HTMLAnchorAttributes) | ({ href?: never } & HTMLButtonAttributes));

	let { children, variant = 'solid', class: className = '', href, ...rest }: Props = $props();

	/** Svelte 把简写的 `<Button download>` 传成布尔 `true`；透传到 `<a download="true">` 会让同源下载把文件名存成 `true`。 */
	const anchorRest = $derived.by(() => {
		const props = { ...(rest as HTMLAnchorAttributes) };
		if ((props.download as unknown) === true) props.download = '';
		return props;
	});

	const base =
		'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border text-[15px] font-medium transition-colors';
	const variants = {
		solid: 'border-teal bg-teal px-6 text-white hover:bg-teal-dark',
		outline: 'border-transparent bg-transparent px-4 text-teal hover:underline'
	};
</script>

{#if href}
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- href 由调用方 resolve() 后传入 -->
	<a {href} class="{base} {variants[variant]} {className}" {...anchorRest}>
		{@render children()}
	</a>
{:else}
	<button class="{base} {variants[variant]} {className}" {...rest as HTMLButtonAttributes}>
		{@render children()}
	</button>
{/if}

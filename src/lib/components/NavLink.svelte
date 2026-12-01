<script lang="ts">
	let {
		href,
		label,
		current,
		onclick
	}: {
		href: string;
		label: string;
		current: boolean;
		onclick?: () => void;
	} = $props();

	const classes = $derived(
		`transition-colors ${current ? 'font-semibold text-ink' : 'text-ink/70 hover:text-ink'}`
	);
</script>

<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- href 由调用方 resolve() 后传入 -->
<a {href} class={classes} aria-current={current ? 'page' : undefined} {onclick}>{label}</a>

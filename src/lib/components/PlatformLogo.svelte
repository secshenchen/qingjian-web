<script lang="ts">
	import { siAndroid, siApple, siLinux } from 'simple-icons';
	import type { PlatformId } from '$lib/releases';

	/**
	 * 各平台的官方标志，单色、随文字颜色。苹果、Tux、Android 取自 Simple Icons（CC0）；
	 * Simple Icons 不收 Windows 标志，按 Windows 11 标志画成四个等大的方块。
	 */
	let {
		id,
		size = 32,
		class: className = ''
	}: { id: PlatformId; size?: number; class?: string } = $props();

	const paths: Record<Exclude<PlatformId, 'windows'>, string> = {
		macos: siApple.path,
		linux: siLinux.path,
		android: siAndroid.path
	};
</script>

<svg
	viewBox="0 0 24 24"
	width={size}
	height={size}
	fill="currentColor"
	aria-hidden="true"
	class={className}
>
	{#if id === 'windows'}
		<path d="M1 1h10.5v10.5H1zM12.5 1H23v10.5H12.5zM1 12.5h10.5V23H1zM12.5 12.5H23V23H12.5z" />
	{:else}
		<path d={paths[id]} />
	{/if}
</svg>

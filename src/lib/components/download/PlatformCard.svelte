<script lang="ts">
	import DownloadSimpleIcon from 'phosphor-svelte/lib/DownloadSimpleIcon';
	import PlatformLogo from '$lib/components/PlatformLogo.svelte';
	import { m } from '$lib/paraglide/messages';
	import { channelLabel, formatSize, latestFor, type Platform } from '$lib/releases';

	/**
	 * 「四个平台」里的一张卡：系统要求与这个平台最新一版的全部安装包，每个包一行直接下载。
	 * `current` 是访客正在用的系统，描一圈边；`requirement` 由页面按安装包格式选好传进来。
	 */
	let {
		platform,
		requirement,
		current = false
	}: { platform: Platform; requirement: string; current?: boolean } = $props();

	const release = $derived(latestFor(platform.id));
	const assets = $derived(release?.assets.filter((a) => a.platform === platform.id) ?? []);
	/** Android 包标预览版；其余平台跟着这一版的渠道，正式版不标 */
	const badge = $derived(
		platform.id === 'android'
			? m.dl_status_preview()
			: release && release.channel !== 'stable'
				? channelLabel(release.channel)
				: null
	);
</script>

<article
	class="flex flex-col rounded-[24px] bg-white p-7 {current
		? 'shadow-[0_0_0_2px_var(--color-teal)]'
		: ''}"
>
	<div class="flex items-center gap-3">
		<PlatformLogo id={platform.id} size={32} />
		{#if badge}
			<span class="ml-auto rounded-full bg-band px-2.5 py-[3px] text-[12px] font-medium text-muted"
				>{badge}</span
			>
		{/if}
	</div>
	<h3 class="mt-5 text-[22px] font-semibold">{platform.name}</h3>
	<p class="mt-1 text-[14px] leading-[1.6] text-muted">{requirement}</p>
	{#if release}
		<p class="mt-1 text-[14px] text-muted">
			{release.version} · {m.dl_released_on({ date: release.date })}
		</p>
	{/if}
	<ul class="mt-auto flex flex-col pt-6">
		{#each assets as asset (asset.file)}
			<li class="border-t border-line first:border-t-0">
				<!-- eslint-disable svelte/no-navigation-without-resolve -- 安装包是外部下载地址 -->
				<a
					class="group flex items-center gap-2 py-2.5 text-[15px] text-teal"
					href={asset.url}
					download
				>
					<span class="font-medium group-hover:underline">{asset.arch}</span>
					<span class="ml-auto text-[13px] text-muted">{formatSize(asset.size)}</span>
					<DownloadSimpleIcon size={17} />
				</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			</li>
		{/each}
	</ul>
</article>

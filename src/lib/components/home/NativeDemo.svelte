<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import { getLocale } from '$lib/paraglide/runtime';
	import { ui } from '$lib/ui.svelte';

	/**
	 * 设置程序「输入」页的两套外观：设置程序自己的 --png 截图，界面语言跟着当前页面，见 scripts/render-home-demos.sh。
	 * 各配一张对应平台的壁纸。先显示访客自己系统的那套（识别不出按 macOS），之后自动轮换，点过之后停在点的那套。
	 */
	const looks = [
		{
			id: 'mac',
			label: 'macOS',
			src: `/assets/home/settings-mac-${getLocale()}.webp`,
			radius: 'rounded-[24px]',
			wall: 'var(--wall-mac)'
		},
		{
			id: 'fluent',
			label: 'Windows',
			src: `/assets/home/settings-fluent-${getLocale()}.webp`,
			radius: 'rounded-[8px]',
			wall: 'var(--wall-win)'
		}
	];

	let current = $state(0);
	let picked = $state(false);

	// 服务端渲染按 macOS 出，到了浏览器再按访客的系统换
	$effect(() => {
		const platform =
			(navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData
				?.platform ?? navigator.userAgent;
		if (/win/i.test(platform)) current = looks.findIndex((look) => look.id === 'fluent');
	});

	$effect(() => {
		if (ui.reducedMotion || picked) return;
		const timer = setInterval(() => (current = (current + 1) % looks.length), 4500);
		return () => clearInterval(timer);
	});
</script>

<div>
	<div class="mx-auto flex w-fit gap-1 rounded-full bg-black/6 p-[3px]" role="tablist">
		{#each looks as look, i (look.id)}
			<button
				role="tab"
				aria-selected={current === i}
				class="rounded-full px-5 py-[7px] text-[14px] transition-colors {current === i
					? 'bg-white font-semibold text-ink shadow-[0_1px_3px_#00000018]'
					: 'text-muted hover:text-ink'}"
				onclick={() => {
					current = i;
					picked = true;
				}}
			>
				{look.label}
			</button>
		{/each}
	</div>

	<div class="relative mt-8 aspect-[16/10] overflow-hidden rounded-[28px]">
		{#each looks as look, i (look.id)}
			<div
				class="absolute inset-0 flex items-center justify-center p-[5%] transition-opacity duration-700 motion-reduce:transition-none {current ===
				i
					? 'opacity-100'
					: 'opacity-0'}"
				style:background={look.wall}
				aria-hidden={current !== i}
			>
				<img
					src={look.src}
					alt={m.home_native_alt({ platform: look.label })}
					class="max-h-full max-w-full {look.radius} shadow-[0_0_0_.5px_#00000038,0_32px_80px_-14px_#141e1480,0_10px_28px_#141e1424]"
				/>
			</div>
		{/each}
	</div>
</div>

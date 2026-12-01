<script lang="ts">
	import ArrowUpLeftIcon from 'phosphor-svelte/lib/ArrowUpLeftIcon';
	import CaretDownIcon from 'phosphor-svelte/lib/CaretDownIcon';
	import CaretLeftIcon from 'phosphor-svelte/lib/CaretLeftIcon';
	import CaretUpIcon from 'phosphor-svelte/lib/CaretUpIcon';
	import ClockCounterClockwiseIcon from 'phosphor-svelte/lib/ClockCounterClockwiseIcon';
	import GlobeIcon from 'phosphor-svelte/lib/GlobeIcon';
	import LockSimpleIcon from 'phosphor-svelte/lib/LockSimpleIcon';
	import MicrophoneIcon from 'phosphor-svelte/lib/MicrophoneIcon';
	import PencilSimpleIcon from 'phosphor-svelte/lib/PencilSimpleIcon';
	import PlusIcon from 'phosphor-svelte/lib/PlusIcon';
	import SquareSplitHorizontalIcon from 'phosphor-svelte/lib/SquareSplitHorizontalIcon';
	import TrashIcon from 'phosphor-svelte/lib/TrashIcon';
	import { m } from '$lib/paraglide/messages';
	import { ui } from '$lib/ui.svelte';

	/**
	 * 局域网同步剪贴板的示意：电脑上选中一段文字复制，经局域网传到手机，手机键盘的剪贴板里出现这一条，点一下粘进浏览器地址栏。
	 * 一拍 250 毫秒；各阶段从第几拍开始见 PHASES，最后一拍后从头再来。
	 */
	const PHASES = { select: 4, copy: 8, send: 12, arrive: 18, paste: 26, end: 40 };

	/** 安卓键盘的界面文字：键盘目前只有中文界面，各语言页面照实显示中文 */
	const PANEL = {
		clipboard: '剪贴板',
		phrases: '常用语',
		edit: '编辑',
		split: '拆词',
		delete: '删除'
	};

	let step = $state(PHASES.paste);

	$effect(() => {
		if (ui.reducedMotion) return;
		step = 0;
		const timer = setInterval(() => (step = (step + 1) % PHASES.end), 250);
		return () => clearInterval(timer);
	});

	const selected = $derived(step >= PHASES.select);
	const copied = $derived(step >= PHASES.copy && step < PHASES.send + 2);
	const sending = $derived(step >= PHASES.send && step < PHASES.arrive);
	const arrived = $derived(step >= PHASES.arrive);
	const pasted = $derived(step >= PHASES.paste);
</script>

<div
	class="grid items-center gap-6 rounded-[28px] bg-[image:var(--wall-mac)] p-6 desk:grid-cols-[1fr_auto_250px] desk:p-10"
	role="img"
	aria-label={m.home_sync_label()}
>
	<!-- 电脑：编辑器窗口，选中一段文字后 ⌘C -->
	<div
		class="relative overflow-hidden rounded-[12px] bg-white shadow-[0_0_0_.5px_#00000038,0_32px_80px_-14px_#141e1480,0_10px_28px_#141e1424]"
	>
		<div class="relative flex h-[36px] items-center gap-[8px] border-b border-black/6 px-[14px]">
			<i class="size-[12px] rounded-full bg-[#ff5f57]"></i>
			<i class="size-[12px] rounded-full bg-[#febc2e]"></i>
			<i class="size-[12px] rounded-full bg-[#28c840]"></i>
			<span class="absolute inset-x-0 text-center text-[13px] font-semibold text-black/70"
				>{m.home_sync_mac_title()}</span
			>
		</div>
		<div class="h-[230px] px-[26px] pt-[22px] text-[17px] leading-[30px] text-[#1d1d1f]">
			<p>{m.home_sync_note_before()}</p>
			<p>
				<span
					class="rounded-[3px] transition-colors duration-300 {selected
						? 'bg-[#b3d7ff]'
						: 'bg-transparent'}">{m.home_sync_text()}</span
				>
			</p>
			<p class="text-[#1d1d1f]/50">{m.home_sync_note_after()}</p>
		</div>
		<span
			class="absolute right-5 bottom-5 rounded-[8px] bg-[#1d1d1f]/85 px-3 py-1.5 text-[15px] font-semibold text-white transition-opacity duration-200 {copied
				? 'opacity-100'
				: 'opacity-0'}">⌘C</span
		>
	</div>

	<!-- 中间：局域网、加密，不经服务器 -->
	<div class="flex flex-col items-center gap-2 text-white">
		<div class="max-desk:rotate-90 relative h-[3px] w-[120px] rounded-full bg-white/35">
			<i
				class="absolute top-1/2 size-[11px] -translate-y-1/2 rounded-full bg-white shadow-[0_0_12px_#fff] transition-[left,opacity] duration-[1400ms] ease-in-out {sending
					? 'left-[calc(100%-11px)] opacity-100'
					: arrived
						? 'left-[calc(100%-11px)] opacity-0'
						: 'left-0 opacity-0'}"
			></i>
		</div>
		<span
			class="mt-2 inline-flex items-center gap-1 rounded-full bg-black/25 px-3 py-1 text-[13px] whitespace-nowrap backdrop-blur"
		>
			<LockSimpleIcon size={13} weight="bold" />{m.home_sync_channel()}
		</span>
	</div>

	<!-- 手机：浏览器的地址栏与搜索记录，下面是青简键盘展开的剪贴板 -->
	<div
		class="mx-auto flex h-[500px] w-[250px] flex-col overflow-hidden rounded-[36px] border-[6px] border-[#1d1d1f] bg-[#f6f5fa] shadow-[0_24px_60px_-12px_#141e1480]"
	>
		<div class="flex flex-1 flex-col gap-1.5 overflow-hidden px-2 pt-7">
			<div
				class="flex h-[36px] shrink-0 items-center gap-2 rounded-[18px] bg-white px-3 text-[11.5px] shadow-[0_1px_2px_#0000000f]"
			>
				<PlusIcon size={13} class="shrink-0" />
				{#if pasted}
					<span class="truncate">{m.home_sync_text()}</span><i
						class="-ml-1.5 inline-block h-[14px] w-[1.5px] shrink-0 bg-teal"
					></i>
				{:else}
					<span class="truncate text-black/50">{m.home_sync_search()}</span>
				{/if}
				<MicrophoneIcon size={13} class="ml-auto shrink-0" />
			</div>
			<ul class="overflow-hidden rounded-[14px] bg-white/80">
				{#each [m.home_sync_history_1, m.home_sync_history_2, m.home_sync_history_3] as item (item)}
					<li
						class="flex h-[32px] items-center gap-2.5 border-b border-black/5 px-3 text-[11.5px] last:border-0"
					>
						<ClockCounterClockwiseIcon size={13} class="shrink-0 text-black/60" />
						<span class="truncate">{item()}</span>
						<ArrowUpLeftIcon size={12} class="ml-auto shrink-0 text-black/60" />
					</li>
				{/each}
			</ul>
		</div>

		<!-- 青简键盘的剪贴板页：顶栏（返回、剪贴板 / 常用语、清空）、条数、卡片列表（新到的一条展开）、底栏 -->
		<div class="flex h-[268px] shrink-0 flex-col bg-[#e9ebe5] px-2 pt-2" lang="zh-Hans">
			<div
				class="flex h-[34px] shrink-0 items-center rounded-[12px] bg-white px-2.5 text-[12px] shadow-[0_1px_0_#0000001a]"
			>
				<CaretLeftIcon size={14} />
				<span class="relative ml-auto font-bold"
					>{PANEL.clipboard}<i
						class="absolute -bottom-[7px] left-1/2 h-[2.5px] w-[18px] -translate-x-1/2 rounded-full bg-[#6f8f3f]"
					></i></span
				>
				<span class="mx-auto text-black/55">{PANEL.phrases}</span>
				<TrashIcon size={14} />
			</div>
			<p class="py-1.5 text-center text-[10px] text-black/55">
				共 {arrived ? 128 : 127}/1000 条
			</p>
			<ul class="flex flex-col gap-1.5 overflow-hidden">
				<li
					class="shrink-0 overflow-hidden rounded-[10px] bg-white px-3 text-[12px] transition-all duration-500 {arrived
						? 'max-h-[80px] pt-2.5 pb-2 opacity-100'
						: 'max-h-0 py-0 opacity-0'} {arrived && !pasted
						? 'ring-2 ring-[#6f8f3f]/70 ring-inset'
						: ''}"
				>
					<div class="flex items-center">
						<span class="truncate">{m.home_sync_text()}</span>
						<CaretUpIcon size={12} class="ml-auto shrink-0 text-black/60" />
					</div>
					<div class="mt-2.5 flex justify-between text-[10px] text-black/75">
						<span class="inline-flex items-center gap-0.5"
							><PencilSimpleIcon size={11} />{PANEL.edit}</span
						>
						<span class="inline-flex items-center gap-0.5"
							><PlusIcon size={11} />{PANEL.phrases}</span
						>
						<span class="inline-flex items-center gap-0.5"
							><SquareSplitHorizontalIcon size={11} />{PANEL.split}</span
						>
						<span class="inline-flex items-center gap-0.5"
							><TrashIcon size={11} />{PANEL.delete}</span
						>
					</div>
				</li>
				{#each [m.home_sync_old_1, m.home_sync_old_2, m.home_sync_old_3] as old (old)}
					<li class="flex shrink-0 items-center rounded-[10px] bg-white px-3 py-2.5 text-[12px]">
						<span class="truncate">{old()}</span>
						<CaretDownIcon size={12} class="ml-auto shrink-0 text-black/60" />
					</li>
				{/each}
			</ul>
			<div class="mt-auto flex h-[30px] shrink-0 items-center justify-between px-2 text-black/70">
				<GlobeIcon size={15} />
				<MicrophoneIcon size={15} />
			</div>
		</div>
	</div>
</div>

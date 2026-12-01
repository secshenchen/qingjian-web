<script lang="ts">
	import CandidateWindow, { type Shot } from './CandidateWindow.svelte';

	/**
	 * 一个 macOS 编辑器窗口（窗口是系统的，候选窗照青简缺省主题画）：已有的前文、正在组的 marked text 与候选窗。
	 * `shot` 为空时不在组句；`committed` 是已上屏的文字，接在前文后面。
	 */
	let {
		title,
		context = '',
		shot = null,
		committed = '',
		class: className = ''
	}: {
		title: string;
		context?: string;
		shot?: Shot | null;
		committed?: string;
		class?: string;
	} = $props();

	const before = $derived(shot ? [...shot.marked].slice(0, shot.cursor).join('') : '');
	const after = $derived(shot ? [...shot.marked].slice(shot.cursor).join('') : '');
</script>

<div
	class="overflow-hidden rounded-[12px] bg-white shadow-[0_0_0_.5px_#00000038,0_32px_80px_-14px_#141e1480,0_10px_28px_#141e1424] {className}"
>
	<div class="relative flex h-[36px] items-center gap-[8px] border-b border-black/6 px-[14px]">
		<i class="size-[12px] rounded-full bg-[#ff5f57]"></i>
		<i class="size-[12px] rounded-full bg-[#febc2e]"></i>
		<i class="size-[12px] rounded-full bg-[#28c840]"></i>
		<span class="absolute inset-x-0 text-center text-[13px] font-semibold text-black/70"
			>{title}</span
		>
	</div>
	<div
		class="px-[26px] pt-[22px] font-[-apple-system,BlinkMacSystemFont,'PingFang_SC',sans-serif] text-[17px] leading-[24px] text-[#1d1d1f]"
		lang="zh-Hans"
	>
		<!-- 候选窗挂在 marked text 开头的下方：macOS 壳取 marked text 第 0 个字符的位置 -->
		<div>
			{context}{committed}<span class="relative"
				>{#if shot}<span class="absolute top-[30px] left-0 z-1"
						><CandidateWindow frame={shot.window} /></span
					>{/if}</span
			>{#if shot}<span class="underline decoration-[#1d1d1f]/60 underline-offset-[3px]"
					>{before}</span
				>{/if}<i class="inline-block h-[22px] w-[2px] translate-y-[4px] bg-[#1d1d1f]"
			></i>{#if shot && after}<span class="underline decoration-[#1d1d1f]/60 underline-offset-[3px]"
					>{after}</span
				>{/if}
		</div>
	</div>
</div>

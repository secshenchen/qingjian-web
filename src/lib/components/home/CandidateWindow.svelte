<script lang="ts" module>
	/** 引擎导出的候选窗一帧（`qingjian-cli --png` 写的 `frames.json` 里的 `window`）。 */
	export type WindowFrame = {
		preedit: [string, string][];
		preedit_cursor: number;
		rows: { index: string; text: string; annotation: [string, string][]; cloud: boolean }[];
		highlighted: number | null;
		footer: string | null;
		previous_page: boolean;
		next_page: boolean;
	};

	/** 逐帧数据文件的一项。 */
	export type Shot = {
		input: string;
		context?: string | null;
		committed?: string | null;
		marked: string;
		cursor: number;
		window: WindowFrame;
	};

	/** 生成脚本写的 JSON 按 [`Shot`] 读（JSON 推不出元组类型） */
	export function asShots(data: unknown): Shot[] {
		return data as Shot[];
	}
</script>

<script lang="ts">
	/**
	 * 竖排候选窗，照 ime `crates/qingjian-render/themes/qingjian/theme.json`（内置主题「青简绿」）的
	 * `windows.vertical` 画：尺寸单位是点，网页里 1 点 = 1 CSS 像素。改主题时这里跟着改。
	 */
	let { frame, dark = false }: { frame: WindowFrame; dark?: boolean } = $props();

	/** 主题 `variables` 的浅 / 深两套值 */
	const palette = {
		light: {
			text: '#000000d8',
			gloss: '#000000a6',
			faint: '#00000073',
			fresh: '#ff8d28',
			cloud: '#00c3d0',
			surface: '#ffffff',
			accent: '#94be527f',
			dim: '#0000002e'
		},
		dark: {
			text: '#ffffffd8',
			gloss: '#ffffffb3',
			faint: '#ffffff73',
			fresh: '#ff9230',
			cloud: '#00d2e0',
			surface: '#1e1e1e',
			accent: '#336f33',
			dim: '#ffffff2e'
		}
	};
	const colors = $derived(dark ? palette.dark : palette.light);

	/** 拼音行在光标处断开，光标画成 1.5 点宽的竖线 */
	const preeditParts = $derived.by(() => {
		const before: [string, string][] = [];
		const after: [string, string][] = [];
		let seen = 0;
		for (const [text, style] of frame.preedit) {
			const chars = [...text];
			const cut = Math.min(Math.max(frame.preedit_cursor - seen, 0), chars.length);
			if (cut > 0) before.push([chars.slice(0, cut).join(''), style]);
			if (cut < chars.length) after.push([chars.slice(cut).join(''), style]);
			seen += chars.length;
		}
		return { before, after };
	});

	function preeditColor(style: string) {
		return style === 'typed' || style === 'pinned' ? colors.gloss : colors.faint;
	}

	function annotationColor(tone: string) {
		if (tone === 'fresh') return colors.fresh;
		if (tone === 'gloss' || tone === 'code') return colors.gloss;
		return colors.faint;
	}
</script>

<div
	class="qj-window inline-flex min-w-[180px] flex-col rounded-[8px] p-[8px]"
	style:background={colors.surface}
	style:color={colors.text}
	lang="zh-Hans"
>
	{#if frame.preedit.length}
		<div class="flex py-[4px] text-[12px] leading-[15px] whitespace-pre">
			{#each preeditParts.before as [text, style], i (i)}
				<span
					style:color={preeditColor(style)}
					class={style === 'struck' ? 'line-through' : ''}
					class:underline={style === 'aux_code' || style === 'pinned'}>{text}</span
				>
			{/each}<i class="inline-block h-[15px] w-[1.5px]" style:background={colors.text}></i>
			{#each preeditParts.after as [text, style], i (i)}
				<span
					style:color={preeditColor(style)}
					class={style === 'struck' ? 'line-through' : ''}
					class:underline={style === 'aux_code' || style === 'pinned'}>{text}</span
				>
			{/each}
		</div>
	{/if}

	{#if frame.rows.length}
		<!-- 主题里候选是一张表（row_height 27）：三列按全表最宽的那格对齐，高亮横跨整行、左右各伸出 4 点 -->
		<div class="grid auto-rows-[27px] grid-cols-[auto_auto_1fr]">
			{#each frame.rows as row, i (i)}
				{#if frame.highlighted === i}
					<span
						class="-mx-[4px] rounded-[4px]"
						style:grid-row={i + 1}
						style:grid-column="1 / -1"
						style:background={colors.accent}
					></span>
				{/if}
				<span
					class="pt-[8px] text-[11px] leading-[14px]"
					style:grid-row={i + 1}
					style:grid-column={1}
					style:color={colors.faint}>{row.index}</span
				>
				<span
					class="pt-[4px] pl-[8px] text-[16px] leading-[19px] whitespace-nowrap"
					style:grid-row={i + 1}
					style:grid-column={2}
					style:color={row.cloud ? colors.cloud : colors.text}>{row.text}</span
				>
				<span
					class="pt-[8px] pl-[8px] text-[12px] leading-[15px] whitespace-nowrap"
					style:grid-row={i + 1}
					style:grid-column={3}
				>
					{#each row.annotation as [text, tone], s (s)}<span style:color={annotationColor(tone)}
							>{text}</span
						>{/each}
				</span>
			{/each}
		</div>
	{/if}

	{#if frame.footer}
		<div class="mt-[4px] flex items-center gap-[3px] self-end text-[11px] leading-[14px]">
			<svg width="9" height="14" viewBox="0 0 9 14" aria-hidden="true">
				<path
					d="M5.5 4.5 3 7 5.5 9.5"
					fill="none"
					stroke={frame.previous_page ? colors.faint : colors.dim}
					stroke-width="1.1"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			</svg>
			<span style:color={colors.faint}>{frame.footer}</span>
			<svg width="9" height="14" viewBox="0 0 9 14" aria-hidden="true">
				<path
					d="M3.5 4.5 6 7 3.5 9.5"
					fill="none"
					stroke={frame.next_page ? colors.faint : colors.dim}
					stroke-width="1.1"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			</svg>
		</div>
	{/if}
</div>

<style>
	/* 主题的 drop-shadow：y 6、blur 12、#0000005a；字族与输入法一样用系统界面字体 */
	.qj-window {
		box-shadow: 0 6px 12px #0000005a;
		font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
	}
</style>

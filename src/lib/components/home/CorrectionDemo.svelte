<script lang="ts">
	import { asShots } from './CandidateWindow.svelte';
	import Editor from './Editor.svelte';
	import shots from './frames/correction.json';
	import { m } from '$lib/paraglide/messages';
	import { ui } from '$lib/ui.svelte';

	/** 逐键的引擎输出，见 scripts/render-home-demos.sh；敲完后空格上屏首选 */
	const frames = asShots(shots);
	const first = frames[frames.length - 1].window.rows[0].text;

	/** 起手停 3 拍，逐键 1 拍，敲完停 8 拍，上屏后停 10 拍重来 */
	const LEAD = 3;
	const HOLD = 8;
	const AFTER = 10;
	const STEPS = LEAD + frames.length + HOLD + AFTER;

	let step = $state(LEAD + frames.length + HOLD);

	$effect(() => {
		if (ui.reducedMotion) return;
		step = 0;
		const timer = setInterval(() => (step = (step + 1) % STEPS), 180);
		return () => clearInterval(timer);
	});

	const count = $derived(Math.min(Math.max(step - LEAD, 0), frames.length));
	const done = $derived(step >= LEAD + frames.length + HOLD);
	const shot = $derived(count > 0 && !done ? frames[count - 1] : null);
</script>

<!-- 一张 macOS 桌面 -->
<div
	class="relative h-[420px] overflow-hidden rounded-[28px] bg-[image:var(--wall-mac)] desk:h-[520px]"
	role="img"
	aria-label={m.home_demo_label()}
>
	<Editor
		class="absolute top-[40px] right-[6%] left-[6%] h-[300px] desk:top-[56px] desk:right-[12%] desk:left-[12%] desk:h-[380px]"
		title={m.home_demo_window()}
		{shot}
		committed={done ? first : ''}
	/>
</div>

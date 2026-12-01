<script lang="ts">
	import { asShots } from './CandidateWindow.svelte';
	import Editor from './Editor.svelte';
	import data from './frames/translation.json';
	import { m } from '$lib/paraglide/messages';
	import { ui } from '$lib/ui.svelte';

	/** 学习语言为英语时敲 yinyue 的逐键引擎输出，见 scripts/render-home-demos.sh */
	const frames = asShots(data);

	/** 起手停 4 拍，逐键 1 拍，敲完停 16 拍重来 */
	const LEAD = 4;
	const HOLD = 16;
	const STEPS = LEAD + frames.length + HOLD;

	let step = $state(LEAD + frames.length);

	$effect(() => {
		if (ui.reducedMotion) return;
		step = 0;
		const timer = setInterval(() => (step = (step + 1) % STEPS), 200);
		return () => clearInterval(timer);
	});

	const count = $derived(Math.min(Math.max(step - LEAD, 0), frames.length));
	const shot = $derived(count > 0 ? frames[count - 1] : null);
</script>

<div
	class="h-full rounded-[28px] bg-[image:var(--wall-mac)] p-6 desk:p-8"
	role="img"
	aria-label={m.home_more_translation_label()}
>
	<Editor class="h-[300px]" title={m.home_demo_window()} {shot} />
</div>

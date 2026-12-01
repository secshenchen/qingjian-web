<script lang="ts">
	import CandidateWindow, { asShots, type Shot } from './CandidateWindow.svelte';
	import { m } from '$lib/paraglide/messages';
	import { ui } from '$lib/ui.svelte';

	/** 几个词各用三种打法敲一遍的逐键引擎输出（`scheme-<词>-<打法>.json`），见 scripts/render-home-demos.sh */
	const files = import.meta.glob<unknown>('./frames/scheme-*.json', {
		eager: true,
		import: 'default'
	});
	const ids = ['full', 'xiaohe', 'wubi'] as const;
	const labels = {
		full: m.home_schemes_full,
		xiaohe: m.home_schemes_xiaohe,
		wubi: m.home_schemes_wubi
	};
	const words: Record<(typeof ids)[number], Shot[]>[] = [];
	for (const [path, data] of Object.entries(files)) {
		const match = /scheme-(\d+)-(full|xiaohe|wubi)\.json$/.exec(path);
		if (!match) continue;
		const index = Number(match[1]);
		words[index] ??= { full: [], xiaohe: [], wubi: [] };
		words[index][match[2] as (typeof ids)[number]] = asShots(data);
	}
	// 只留三种打法都齐的词：数据缺了哪个就跳过这个词，不让某一栏空着
	words.splice(
		0,
		words.length,
		...words.filter((word) => word && ids.every((id) => word[id].length))
	);

	/** 每个词：三个一起起手 3 拍，逐键 1 拍，最长的敲完后停 9 拍，再换下一个词 */
	const LEAD = 3;
	const HOLD = 9;
	const lengths = words.map((word) => Math.max(...ids.map((id) => word[id].length)));

	let word = $state(0);
	let step = $state(LEAD + lengths[0]);

	$effect(() => {
		if (ui.reducedMotion) return;
		word = 0;
		step = 0;
		const timer = setInterval(() => {
			step += 1;
			if (step >= LEAD + lengths[word] + HOLD) {
				step = 0;
				word = (word + 1) % words.length;
			}
		}, 230);
		return () => clearInterval(timer);
	});

	function shotOf(frames: Shot[]) {
		const count = Math.min(Math.max(step - LEAD, 0), frames.length);
		return count > 0 ? frames[count - 1] : null;
	}
</script>

<div
	class="grid gap-10 wide:grid-cols-3 wide:gap-6"
	role="group"
	aria-label={m.home_schemes_label()}
>
	{#each ids as id (id)}
		{@const shot = shotOf(words[word][id])}
		<div class="flex flex-col items-center">
			<p class="text-[15px] font-semibold">{labels[id]()}</p>
			<p class="mt-1 h-[22px] font-mono text-[15px] tracking-[.08em] text-muted">
				{shot?.input ?? ''}<span class="animate-caret motion-reduce:animate-none">▍</span>
			</p>
			<div class="mt-5 h-[220px]">
				{#if shot}
					<CandidateWindow frame={shot.window} />
				{/if}
			</div>
		</div>
	{/each}
</div>

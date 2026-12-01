<script lang="ts">
	import { asShots, type Shot } from './CandidateWindow.svelte';
	import Editor from './Editor.svelte';
	import data from './frames/learning.json';
	import { m } from '$lib/paraglide/messages';
	import { ui } from '$lib/ui.svelte';

	/**
	 * 敲一句、用分次选词把「张伟」改成「张薇」、再敲同一句的引擎输出，见 scripts/render-home-demos.sh。
	 * 候选、排序与选完的样子都是引擎给的；网页只模拟按方向键把高亮移到要选的那个。
	 */
	const shots = asShots(data);
	const firstPick = shots.findIndex((shot) => shot.input.startsWith('!'));
	const lastPick = shots.findLastIndex((shot) => shot.input.startsWith('!'));

	type Beat = { round: 0 | 1; shot: Shot | null; committed: string };

	/** 整段动画逐拍排好：敲第一遍 → 每次选词先把高亮移过去再选 → 整句上屏 → 敲第二遍 → 停 */
	const beats: Beat[] = (() => {
		const list: Beat[] = [];
		const add = (beat: Beat, times = 1) => {
			for (let i = 0; i < times; i++) list.push(beat);
		};
		add({ round: 0, shot: null, committed: '' }, 4);
		for (const shot of shots.slice(0, firstPick)) add({ round: 0, shot, committed: '' });
		add({ round: 0, shot: shots[firstPick - 1], committed: '' }, 6);
		for (let i = firstPick; i <= lastPick; i++) {
			const before = shots[i - 1];
			const target = Number(shots[i].input.slice(1)) - 1;
			for (let h = 1; h <= target; h++) {
				add({
					round: 0,
					shot: { ...before, window: { ...before.window, highlighted: h } },
					committed: ''
				});
			}
			const after = shots[i];
			add(
				after.committed
					? { round: 0, shot: null, committed: after.committed }
					: { round: 0, shot: after, committed: '' },
				after.committed ? 12 : 5
			);
		}
		add({ round: 1, shot: null, committed: '' }, 4);
		const second = shots.slice(lastPick + 1);
		for (const shot of second) add({ round: 1, shot, committed: '' });
		add({ round: 1, shot: second[second.length - 1], committed: '' }, 18);
		return list;
	})();

	let step = $state(beats.length - 1);

	$effect(() => {
		if (ui.reducedMotion) return;
		step = 0;
		const timer = setInterval(() => (step = (step + 1) % beats.length), 180);
		return () => clearInterval(timer);
	});

	const beat = $derived(beats[step]);
</script>

<div
	class="rounded-[28px] bg-[image:var(--wall-mac)] p-6 desk:p-10"
	role="img"
	aria-label={m.home_learn_label()}
>
	<div class="mx-auto max-w-[620px]">
		<p class="mb-3 text-center text-[15px] font-semibold text-ink/80">
			{beat.round === 0 ? m.home_learn_first() : m.home_learn_again()}
		</p>
		<Editor
			class="h-[400px]"
			title={m.home_demo_window()}
			shot={beat.shot}
			committed={beat.committed}
		/>
	</div>
</div>

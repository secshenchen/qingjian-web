<script lang="ts">
	import { asShots, type Shot } from './CandidateWindow.svelte';
	import Editor from './Editor.svelte';
	import { m } from '$lib/paraglide/messages';
	import { ui } from '$lib/ui.svelte';

	/**
	 * 几个例子各敲一遍：不用模型与用模型的逐键引擎输出（`model-<例>-off.json` 与 `model-<例>-<模型>.json`），
	 * 见 scripts/render-home-demos.sh。按模型分选项卡，各播各的例子；缺省停在知意。
	 */
	const files = import.meta.glob<unknown>('./frames/model-*.json', {
		eager: true,
		import: 'default'
	});
	type Model = 'zhiyi' | 'tongbian';
	const models: Model[] = ['zhiyi', 'tongbian'];
	const names: Record<Model, () => string> = {
		zhiyi: m.home_model_zhiyi,
		tongbian: m.home_model_tongbian
	};
	type Example = { model: Model; off: Shot[]; on: Shot[] };
	const all: Example[] = [];
	for (const [path, data] of Object.entries(files)) {
		const match = /model-(\d+)-(off|zhiyi|tongbian)\.json$/.exec(path);
		if (!match) continue;
		const index = Number(match[1]);
		all[index] ??= { model: 'zhiyi', off: [], on: [] };
		if (match[2] === 'off') all[index].off = asShots(data);
		else {
			all[index].model = match[2] as Model;
			all[index].on = asShots(data);
		}
	}
	// 只留两边都齐的例子：生成脚本重写到一半时开发服务器热更新，缺了的跳过，不让整页崩
	const examples = all.filter((example) => example?.off.length && example.on.length);
	const byModel = (model: Model) => examples.filter((example) => example.model === model);

	/** 每个例子：起手停 4 拍，逐键 1 拍，敲完停 14 拍，再换下一个 */
	const LEAD = 4;
	const HOLD = 14;

	let model = $state<Model>('zhiyi');
	let example = $state(0);
	let step = $state(LEAD + byModel('zhiyi')[0].off.length);

	const list = $derived(byModel(model));
	const current = $derived(list[example % list.length]);

	// 换了选项卡从这个模型的第一个例子重新播
	$effect(() => {
		const playing = list;
		example = 0;
		step = ui.reducedMotion ? LEAD + playing[0].off.length : 0;
		if (ui.reducedMotion) return;
		const timer = setInterval(() => {
			step += 1;
			if (step >= LEAD + playing[example].off.length + HOLD) {
				step = 0;
				example = (example + 1) % playing.length;
			}
		}, 190);
		return () => clearInterval(timer);
	});

	const count = $derived(Math.min(Math.max(step - LEAD, 0), current.off.length));
	const sides = $derived([
		{ id: 'off', label: m.home_model_off(), frames: current.off },
		{ id: 'on', label: names[model](), frames: current.on }
	]);
</script>

<div>
	<div class="mx-auto flex w-fit gap-1 rounded-full bg-black/6 p-[3px]" role="tablist">
		{#each models as id (id)}
			<button
				role="tab"
				aria-selected={model === id}
				class="rounded-full px-5 py-[7px] text-[14px] transition-colors {model === id
					? 'bg-white font-semibold text-ink shadow-[0_1px_3px_#00000018]'
					: 'text-muted hover:text-ink'}"
				onclick={() => (model = id)}
			>
				{names[id]()}
			</button>
		{/each}
	</div>

	<div
		class="mt-8 grid gap-6 rounded-[28px] bg-[image:var(--wall-mac)] p-6 desk:p-10 wide:grid-cols-2"
		role="group"
		aria-label={m.home_model_label()}
	>
		{#each sides as side (side.id)}
			<div>
				<p class="mb-3 text-center text-[15px] font-semibold text-ink/80">{side.label}</p>
				<Editor
					class="h-[300px]"
					title={m.home_demo_window()}
					context={side.frames[0].context ?? ''}
					shot={count > 0 ? side.frames[count - 1] : null}
				/>
			</div>
		{/each}
	</div>
</div>

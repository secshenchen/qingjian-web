<script lang="ts">
	import ArrowSquareOutIcon from 'phosphor-svelte/lib/ArrowSquareOutIcon';
	import CaretDownIcon from 'phosphor-svelte/lib/CaretDownIcon';
	import DownloadSimpleIcon from 'phosphor-svelte/lib/DownloadSimpleIcon';
	import ReleaseNotes from './ReleaseNotes.svelte';
	import { m } from '$lib/paraglide/messages';
	import {
		channelLabel,
		formatBuiltAt,
		formatSize,
		platforms,
		previewPlatforms,
		releasedPlatforms,
		shortCommit,
		type PlatformId,
		type Release,
		type ReleaseGroup
	} from '$lib/releases';

	/** 版本列表：按平台筛选，每个版本一条折叠卡片，展开看构建信息、更新日志与安装包（带 SHA-256） */
	let { groups }: { groups: ReleaseGroup[] } = $props();

	function platformName(id: PlatformId | null) {
		return platforms.find((p) => p.id === id)?.name ?? id ?? '';
	}

	/** 构建行：共用一个 GitHub Release 的几个平台合成一行（0.1.4 起），更早按平台分开发的各占一行 */
	function releaseLines(builds: Release[]) {
		const lines: { build: Release; names: string }[] = [];
		for (const build of builds) {
			const same = lines.find((line) => build.tag && line.build.tag === build.tag);
			if (same) same.names += ` / ${platformName(build.platform)}`;
			else lines.push({ build, names: platformName(build.platform) });
		}
		return lines;
	}

	let tab = $state<'all' | PlatformId>('all');
	const tabs = $derived([
		{ id: 'all' as const, name: m.dl_tab_all() },
		...releasedPlatforms.map((p) => ({ id: p.id, name: p.name }))
	]);
	/** 只看某平台时，只留有该平台构建的版本，且每条只显示那个平台的构建 */
	const shownGroups = $derived<ReleaseGroup[]>(
		tab === 'all'
			? groups
			: groups
					.map((g) => ({ ...g, builds: g.builds.filter((b) => b.platform === tab) }))
					// 本地预览的版本没有构建，按更新日志的平台前缀判断归属
					.filter(
						(g) =>
							g.builds.length > 0 || (g.preview && previewPlatforms(g.notes).some((p) => p === tab))
					)
	);
</script>

<div
	class="mx-auto mb-8 flex w-fit flex-wrap justify-center gap-1 rounded-full bg-white p-1"
	role="tablist"
	aria-label={m.dl_tabs_label()}
>
	{#each tabs as item (item.id)}
		<button
			type="button"
			role="tab"
			aria-selected={tab === item.id}
			class="rounded-full px-4 py-1.5 text-[14px] transition-colors {tab === item.id
				? 'bg-ink text-white'
				: 'text-muted hover:text-ink'}"
			onclick={() => (tab = item.id)}
		>
			{item.name}
		</button>
	{/each}
</div>

<div class="flex flex-col gap-3">
	{#each shownGroups as group (group.version)}
		<details class="group rounded-[20px] bg-white">
			<summary
				class="flex cursor-pointer list-none items-baseline gap-x-3 px-6 py-5 [&::-webkit-details-marker]:hidden"
			>
				<h3 class="text-[20px] font-semibold">{group.version}</h3>
				<span class="text-[14px] text-muted"
					>{group.preview ? m.dl_unreleased() : group.date} · {channelLabel(group.channel)}</span
				>
				<CaretDownIcon
					size={16}
					class="ml-auto shrink-0 self-center text-muted transition-transform group-open:rotate-180"
				/>
			</summary>
			<div class="border-t border-line px-6 pt-4 pb-6">
				<!-- 每个平台一行：提交、构建时间、GitHub Release 与 Gitee 发行版。本地预览的版本还没有构建 -->
				{#if !group.preview}
					<ul class="flex flex-col gap-1 text-[13px] text-muted">
						{#each releaseLines(group.builds) as { build, names } ((build.tag || build.version) + build.platform)}
							<li class="flex flex-wrap items-center gap-x-2">
								<strong class="font-medium text-ink">{names}</strong>
								{#if build.commit}<span
										>· {m.dl_commit()} <code>{shortCommit(build.commit)}</code></span
									>{/if}
								{#if build.builtAt}<span
										>· {m.dl_built_at({ time: formatBuiltAt(build.builtAt) })}</span
									>{/if}
								<span>·</span>
								<!-- eslint-disable svelte/no-navigation-without-resolve -- 外部链接 -->
								<a
									class="inline-flex items-center gap-1 text-teal hover:underline"
									href={build.pageUrl}
									target="_blank"
									rel="noopener"
								>
									GitHub Release <ArrowSquareOutIcon size={13} />
								</a>
								{#if build.gitlabPageUrl}
									<a
										class="inline-flex items-center gap-1 text-teal hover:underline"
										href={build.gitlabPageUrl}
										target="_blank"
										rel="noopener"
									>
										GitLab Release <ArrowSquareOutIcon size={13} />
									</a>
								{/if}
								<a
									class="inline-flex items-center gap-1 text-teal hover:underline"
									href={build.giteePageUrl}
									target="_blank"
									rel="noopener"
								>
									Gitee <ArrowSquareOutIcon size={13} />
								</a>
								<!-- eslint-enable svelte/no-navigation-without-resolve -->
							</li>
						{/each}
					</ul>
					{#if group.mirrors.length > 0}
						<p class="mt-1 flex flex-wrap items-center gap-x-2 text-[13px] text-muted">
							{m.dl_mirrors_note()}
							<!-- eslint-disable svelte/no-navigation-without-resolve -- 外部链接 -->
							{#each group.mirrors as mirror (mirror.url)}
								<a
									class="inline-flex items-center gap-1 text-teal hover:underline"
									href={mirror.url}
									target="_blank"
									rel="noopener">{mirror.name} <ArrowSquareOutIcon size={13} /></a
								>
							{/each}
							<!-- eslint-enable svelte/no-navigation-without-resolve -->
						</p>
					{/if}
				{/if}

				<ReleaseNotes notes={group.notes} class="mt-5" />

				{#if !group.preview}
					<div class="mt-6 overflow-x-auto rounded-[12px] border border-line">
						<table class="w-full min-w-[560px] text-left text-[13px]">
							<thead class="bg-band text-[12px] text-muted">
								<tr>
									<th class="px-3 py-2 font-medium">{m.dl_col_platform()}</th>
									<th class="px-3 py-2 font-medium">{m.dl_col_chip()}</th>
									<th class="px-3 py-2 font-medium">{m.dl_col_file()}</th>
									<th class="px-3 py-2 font-medium">{m.dl_col_size()}</th>
									<th class="px-3 py-2 font-medium"></th>
								</tr>
							</thead>
							<tbody>
								{#each group.builds.flatMap((b) => b.assets) as asset (asset.file)}
									<tr class="border-t border-line">
										<td class="px-3 py-2 whitespace-nowrap">{platformName(asset.platform)}</td>
										<td class="px-3 py-2 whitespace-nowrap text-muted">{asset.arch}</td>
										<td class="px-3 py-2">
											<code class="text-[12px] text-ink">{asset.file}</code>
											{#if asset.sha256}
												<span
													class="mt-1 block font-mono text-[11px] leading-[1.5] break-all text-muted"
													>SHA-256 {asset.sha256}</span
												>
											{/if}
										</td>
										<td class="px-3 py-2 whitespace-nowrap text-muted">{formatSize(asset.size)}</td>
										<td class="px-3 py-2 text-right whitespace-nowrap">
											<!-- eslint-disable svelte/no-navigation-without-resolve -- 安装包是外部下载地址 -->
											<a
												class="inline-flex items-center gap-1 text-teal hover:underline"
												href={asset.url}
												download
											>
												{m.dl_download()}
												<DownloadSimpleIcon size={15} />
											</a>
											<!-- eslint-enable svelte/no-navigation-without-resolve -->
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{/if}
			</div>
		</details>
	{/each}
</div>

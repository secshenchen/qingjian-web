<script lang="ts">
	import XIcon from 'phosphor-svelte/lib/XIcon';
	import { m } from '$lib/paraglide/messages';

	/**
	 * GitHub 组织申诉恢复期间的全站置顶提示，引导访问者前往 GitLab / Gitee。
	 * 点关闭记进 localStorage 不再弹出；GitHub 恢复后删掉本组件引用即可。
	 */
	const DISMISSED_KEY = 'qingjian-github-notice-dismissed';

	let visible = $state(true);

	$effect(() => {
		try {
			if (localStorage.getItem(DISMISSED_KEY) === '1') {
				visible = false;
			}
		} catch {
			// 隐私模式等拿不到存储时照常提示
		}
	});

	function dismiss() {
		visible = false;
		try {
			localStorage.setItem(DISMISSED_KEY, '1');
		} catch {
			// 存不下就只关这一次
		}
	}
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- 外部托管平台链接 -->

{#if visible}
	<div
		class="relative z-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-teal/15 bg-teal/8 px-5 py-2 text-center text-[13px]"
		role="region"
		aria-label={m.notice_label()}
	>
		<span class="text-ink">{m.notice_github_text()}</span>
		<span class="inline-flex items-center gap-2.5">
			<a
				class="font-semibold text-teal hover:underline"
				href="https://gitlab.com/qingjian-team/qingjian"
				target="_blank"
				rel="noopener"
			>
				GitLab
			</a>
			<span class="text-muted" aria-hidden="true">·</span>
			<a
				class="font-semibold text-teal hover:underline"
				href="https://gitee.com/qingjian-team/qingjian"
				target="_blank"
				rel="noopener"
			>
				Gitee
			</a>
		</span>
		<button
			type="button"
			class="inline-flex items-center gap-1 text-muted transition-colors hover:text-ink"
			aria-label={m.notice_dismiss()}
			onclick={dismiss}
		>
			<XIcon size={14} />
		</button>
	</div>
{/if}

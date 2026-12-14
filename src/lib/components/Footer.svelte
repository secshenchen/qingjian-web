<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import NavLink from './NavLink.svelte';
	import { isCurrentPath, navLinks } from '$lib/data';
	import { localized, plainPath } from '$lib/i18n';
	import { m } from '$lib/paraglide/messages';

	/** 站点上线于 2026 年，跨年后显示为区间 */
	const START_YEAR = 2026;
	const currentYear = new Date().getFullYear();
	const copyrightYears = currentYear > START_YEAR ? `${START_YEAR}-now` : `${START_YEAR}`;

	/** 社区链接。X 账号还没开，先不列 */
	const community = [
		{ label: 'GitHub', href: 'https://github.com/qingjian-team' },
		{ label: 'GitLab', href: 'https://gitlab.com/qingjian-team' },
		{ label: 'Gitee', href: 'https://gitee.com/qingjian-team' }
	];
</script>

<!-- 两行：上面品牌一句话与链接，下面版权；链接横排，不撑高。白底，与上面的灰底收尾用细线隔开 -->
<footer class="border-t border-black/8 text-[12px] text-muted">
	<div class="mx-auto max-w-[1120px] px-5 py-8">
		<div
			class="flex flex-col gap-4 border-b border-black/10 pb-5 desk:flex-row desk:items-center desk:justify-between"
		>
			<p>{m.home_footer_about()}</p>
			<nav aria-label={m.footer_site()}>
				<ul class="flex flex-wrap gap-x-5 gap-y-2">
					{#each navLinks as link (link.path)}
						<li>
							<NavLink
								href={localized(resolve(link.path))}
								label={link.label()}
								current={isCurrentPath(plainPath(page.url), link.path)}
							/>
						</li>
					{/each}
				</ul>
			</nav>
		</div>
		<div class="flex flex-col gap-2 pt-5 desk:flex-row desk:justify-between">
			<span>
				© {copyrightYears}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- 官网绝对地址 -->
				<a class="transition-colors hover:text-ink" href="https://qingjian.app">青简 Qingjian</a>
			</span>
			<ul class="flex gap-5" aria-label={m.footer_community()}>
				{#each community as item (item.href)}
					<li>
						<!-- eslint-disable svelte/no-navigation-without-resolve -- 外部链接 -->
						<a
							class="text-ink/70 transition-colors hover:text-ink"
							href={item.href}
							target="_blank"
							rel="noopener">{item.label}</a
						>
						<!-- eslint-enable svelte/no-navigation-without-resolve -->
					</li>
				{/each}
			</ul>
		</div>
	</div>
</footer>

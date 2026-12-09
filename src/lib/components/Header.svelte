<script lang="ts">
	import ListIcon from 'phosphor-svelte/lib/ListIcon';
	import { siGitlab } from 'simple-icons';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Brand from './Brand.svelte';
	import LanguageMenu from './LanguageMenu.svelte';
	import NavLink from './NavLink.svelte';
	import { isCurrentPath, navLinks } from '$lib/data';
	import { localized, plainPath } from '$lib/i18n';
	import { m } from '$lib/paraglide/messages';

	let menu = $state(false);
</script>

<header
	class="sticky top-0 z-8 h-[52px] border-b border-black/8 bg-white/80 backdrop-blur-xl backdrop-saturate-150"
>
	<div class="mx-auto flex h-full max-w-[1120px] items-center justify-between px-5">
		<Brand />

		<button class="desk:hidden" aria-label={m.nav_open_menu()} onclick={() => (menu = !menu)}>
			<ListIcon size={22} />
		</button>

		<nav
			class="absolute top-[52px] right-0 left-0 flex-col gap-5 border-b border-black/8 bg-white px-6 py-6 text-[15px] desk:static desk:flex desk:flex-row desk:items-center desk:gap-7 desk:border-0 desk:bg-transparent desk:p-0 desk:text-[13px] {menu
				? 'flex'
				: 'hidden'}"
		>
			{#each navLinks as link (link.path)}
				<NavLink
					href={localized(resolve(link.path))}
					label={link.label()}
					current={isCurrentPath(plainPath(page.url), link.path)}
					onclick={() => (menu = false)}
				/>
			{/each}
			<LanguageMenu onpick={() => (menu = false)} />
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- 外部链接（GitHub 申诉恢复前暂指 GitLab） -->
			<a
				class="flex items-center gap-1.5 text-ink/70 transition-colors hover:text-ink"
				href="https://gitlab.com/qingjian-team/qingjian"
				target="_blank"
				rel="noopener"
				aria-label={m.nav_gitlab_label()}
				onclick={() => (menu = false)}
			>
				<!-- GitLab 官方标志，取自 Simple Icons（CC0） -->
				<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
					<path d={siGitlab.path} />
				</svg>
				<span class="desk:hidden">GitLab</span>
			</a>
		</nav>
	</div>
</header>

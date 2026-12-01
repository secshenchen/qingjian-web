import contributors from '../content/contributors.json';
import { releaseGroups, splitContributors } from '$lib/releases';

/** 关于页头像墙上的一个人；commits 为 0 表示只在更新日志里出现过 */
export type CommunityMember = { login: string; commits: number };

/**
 * 社区贡献者：先是 GitHub 上有提交的（构建时拉取，按提交数排），
 * 再补上更新日志「本版社区贡献」里写了、但没有提交记录的人（按最早出现的版本排）。
 * GitHub 用户名不区分大小写，按小写去重。
 */
export const communityMembers: CommunityMember[] = (() => {
	// 拉取失败时文件是空数组，推断出的类型是 never[]，这里写明元素类型
	const github = contributors as { login: string; contributions: number }[];
	const members: CommunityMember[] = github.map((c) => ({
		login: c.login,
		commits: c.contributions
	}));
	const seen = new Set(members.map((c) => c.login.toLowerCase()));
	for (const group of [...releaseGroups].reverse()) {
		if (group.preview) continue;
		for (const { login } of splitContributors(group.notes).contributors) {
			if (seen.has(login.toLowerCase())) continue;
			seen.add(login.toLowerCase());
			members.push({ login, commits: 0 });
		}
	}
	return members;
})();

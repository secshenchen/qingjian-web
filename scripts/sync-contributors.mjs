// 关于页「社区贡献者」头像墙的 GitHub 部分：构建时取主仓库、词库仓库、主题仓库的贡献者列表，合并后按提交数排序。
// 更新日志里写了名字、但没有提交记录的人，由页面再从 releases.json 补在后面（见 src/lib/contributors.ts）。
//
// 不计入：机器人账号（type 不是 User）与 TEAM 里的维护者。
// GITHUB_TOKEN（构建共用的只读令牌）有就带上；不带时 GitHub 匿名限额每小时 60 次，三个仓库各一两页用不完。
// 本地开发（非 CI）一小时内拉过就直接用本地文件。
// 拉不到时：本地已有上一次的产物就沿用，没有就写空列表并警告。头像墙不是关键内容，不为它让构建失败。
//
// 产物（在 .gitignore 里）：src/content/contributors.json，[{ login, contributions }]

import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TARGET = join(root, 'src/content/contributors.json');
const REPOS = [
	'qingjian-team/qingjian',
	'qingjian-team/qingjian-dicts',
	'qingjian-team/qingjian-themes'
];
const TEAM = new Set(['yenharvey']);
const FRESH_MS = 60 * 60 * 1000;
const TIMEOUT_MS = 20_000;

function log(message) {
	console.log(`[sync-contributors] ${message}`);
}

/** 一个仓库的全部贡献者，按页取到不足一页为止 */
async function contributorsOf(repo) {
	const headers = { accept: 'application/vnd.github+json', 'user-agent': 'qingjian-web-build' };
	if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
	const all = [];
	for (let page = 1; ; page++) {
		const response = await fetch(
			`https://api.github.com/repos/${repo}/contributors?per_page=100&page=${page}`,
			{ headers, signal: AbortSignal.timeout(TIMEOUT_MS) }
		);
		if (!response.ok) throw new Error(`${repo}：HTTP ${response.status}`);
		const batch = await response.json();
		all.push(...batch);
		if (batch.length < 100) return all;
	}
}

mkdirSync(dirname(TARGET), { recursive: true });
if (!process.env.CI && existsSync(TARGET) && Date.now() - statSync(TARGET).mtimeMs < FRESH_MS) {
	log('本地 src/content/contributors.json 一小时内拉过，直接用；要强制刷新就删掉它');
} else {
	try {
		const counts = new Map();
		for (const repo of REPOS) {
			for (const { login, type, contributions } of await contributorsOf(repo)) {
				if (type !== 'User' || TEAM.has(login)) continue;
				counts.set(login, (counts.get(login) ?? 0) + contributions);
			}
		}
		const list = [...counts]
			.map(([login, contributions]) => ({ login, contributions }))
			.sort((a, b) => b.contributions - a.contributions || a.login.localeCompare(b.login));
		writeFileSync(TARGET, JSON.stringify(list, null, '\t') + '\n');
		log(`${list.length} 位贡献者`);
	} catch (error) {
		if (existsSync(TARGET)) {
			log(`拉取失败（${error.message}），沿用本地已有的 src/content/contributors.json`);
		} else {
			writeFileSync(TARGET, '[]\n');
			log(`拉取失败（${error.message}），写入空列表，关于页只显示更新日志里的贡献者`);
		}
	}
}

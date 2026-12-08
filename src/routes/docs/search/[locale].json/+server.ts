import { error } from '@sveltejs/kit';
import { buildSearchIndex } from '$lib/docs/search.server';
import { locales, type Locale } from '$lib/i18n';
import type { EntryGenerator, RequestHandler } from './$types';

/** 各语言文档搜索索引在构建时预渲染为静态 JSON，线上零计算开销 */
export const prerender = true;

export const entries: EntryGenerator = () => locales.map((locale) => ({ locale }));

export const GET: RequestHandler = ({ params }) => {
	const locale = params.locale as Locale;
	if (!(locales as readonly string[]).includes(locale)) {
		error(404, 'Unsupported locale');
	}
	const payload = JSON.stringify(buildSearchIndex(locale));
	return new Response(payload, {
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};

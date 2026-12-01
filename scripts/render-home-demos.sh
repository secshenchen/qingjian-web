#!/usr/bin/env bash
# 首页演示的素材。动画候选窗的逐帧数据：用 ime 的 qingjian-cli --png 跑引擎，取它写的 frames.json（拼音行分段、候选、页码、行内文字），
# 存到 src/lib/components/home/frames/。网页按内置主题「青简绿」的参数自己画候选窗，CLI 同时出的真实渲染 PNG 只用来对照。
# 用法：scripts/render-home-demos.sh [ime 仓库目录] [对照图目录]；ime 缺省 ../ime，要先 cargo build --release -p qingjian-cli 并备好 data/generated。
# 配置用空文件（缺省设置）；知意按缺省的均衡档。
set -euo pipefail

web="$(cd "$(dirname "$0")/.." && pwd)"
ime="$(cd "${1:-$web/../ime}" && pwd)"
reference="${2:-}"
cli="$ime/target/release/qingjian-cli"
frames="$web/src/lib/components/home/frames"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
: >"$work/empty.toml"
# 先全部写到临时目录，最后一次换过去：开发服务器开着时不会热更新到写了一半的数据
out="$work/frames"
mkdir -p "$out" "$frames"
# 一页几个候选：演示多数用 5 个，窗口矮一些；要选到第 6 个以后的用缺省的 9 个
limit=5
# 学习语言：演示多数按「不显示」出图，候选翻译那一段清空它、用缺省的英语
gloss=(--png-no-translation)

# 一段输入的每个前缀，逐键一帧
prefixes() {
	local word=$1 i
	for ((i = 1; i <= ${#word}; i++)); do printf '%s\n' "${word:0:i}"; done
}

# render <名字> <输入> [其他 CLI 参数...]：逐键敲完一段输入
render() {
	local name=$1 word=$2
	shift 2
	# shellcheck disable=SC2046 # 前缀逐行展开成多个参数
	shot "$name" "$@" $(prefixes "$word")
}

# shot <名字> <CLI 参数与输入...>：输入写 `!N` 是把当前第 N 个候选上屏
shot() {
	local name=$1
	shift
	rm -rf "$work/png"
	(cd "$ime" && "$cli" --config "$work/empty.toml" --limit "$limit" ${gloss[@]+"${gloss[@]}"} \
		--png "$work/png" "$@" >/dev/null 2>&1)
	cp "$work/png/frames.json" "$out/$name.json"
	if [[ -n $reference ]]; then
		mkdir -p "$reference/$name"
		cp "$work/png"/*.png "$reference/$name/"
	fi
}

render correction jintaintianqizhenhao
# 输入方案：同几个词用三种打法各敲一遍，网页轮流播；每个词三种打法的首选都得是它
schemes=(输入法:shurufa:uurufa:ltif 你好:nihao:nihc:wqvb 谢谢:xiexie:xpxp:ytyt 朋友:pengyou:pgyz:eedc)
for i in "${!schemes[@]}"; do
	IFS=: read -r _ full xiaohe wubi <<<"${schemes[$i]}"
	render "scheme-$i-full" "$full"
	render "scheme-$i-xiaohe" "$xiaohe" --shuangpin xiaohe
	render "scheme-$i-wubi" "$wubi" --code "$ime/data/generated/schemes/wubi86.qj"
done

# 本地模型：几个例子各敲一遍，不用模型与用模型（知意看前文，含章·通变不看前文）。
# 模型目录：知意用设置里下载到的（可用 QINGJIAN_ZHIYI 指定），通变用 ime 的 data/models（可用 QINGJIAN_TONGBIAN 指定）
zhiyi="${QINGJIAN_ZHIYI:-$HOME/Library/Application Support/Qingjian/downloads/models/zhiyi}"
tongbian="${QINGJIAN_TONGBIAN:-$ime/data/models/hanzhang-tongbian/model.qjm}"
# 网页上按模型分选项卡：知意播看前文的例子，通变播按拼音造句的例子
models=(
	'zhiyi|我的手机没电了，|bangwochongyixiadian'
	'zhiyi|银行卡丢了，|yaoganjinguashi'
	'zhiyi|下周要去北京出差，|bangwodingyixiajipiao'
	'zhiyi|这道菜太咸了，下次少放点|yan'
	'tongbian||tianqiyubaoshuomingtianyouyu'
	'tongbian||bangwonayixiakuaidi'
	'tongbian||qingbaxiangzishangsuo'
	'tongbian||nibiewangledaisan'
)
for i in "${!models[@]}"; do
	IFS='|' read -r model context word <<<"${models[$i]}"
	case $model in
	zhiyi) flags=(--zhiyi "$zhiyi") ;;
	tongbian) flags=(--neural "$tongbian") ;;
	esac
	if [[ -n $context ]]; then
		render "model-$i-off" "$word" --png-context "$context"
		render "model-$i-$model" "$word" --png-context "$context" "${flags[@]}"
	else
		render "model-$i-off" "$word"
		render "model-$i-$model" "$word" "${flags[@]}"
	fi
done

# 个人学习：敲一句，分次选词把「张伟」改成「张薇」（明天 / 和 / 张薇 / 开会），再敲同一句
sentence=mingtianhezhangweikaihui
limit=9
# shellcheck disable=SC2046
shot learning $(prefixes "$sentence") '!4' '!9' '!8' '!1' $(prefixes "$sentence")

# 生态：候选翻译，学习语言用缺省的英语
limit=5
gloss=()
render translation yinyue

# 新数据覆盖过去，再删掉这一轮没生成的旧文件
cp "$out"/*.json "$frames/"
for old in "$frames"/*.json; do
	[[ -e "$out/$(basename "$old")" ]] || rm "$old"
done

# 原生体验：设置程序「输入」页的两套外观，七种界面语言各一张，用设置程序自己的 --png 截图
# （QINGJIAN_SETTINGS_LOOK 在 Mac 上也能截 Windows 那套），要先 cargo build --release -p qingjian-settings
settings="$ime/target/release/qingjian-settings"
assets="$web/static/assets/home"
mkdir -p "$assets"
rm -f "$assets"/settings-*.webp
for locale in zh-Hans zh-Hant en ja es vi de; do
	printf '[general]\nui_language = "%s"\n' "$locale" >"$work/settings.toml"
	for look in mac fluent; do
		rm -rf "$work/settings"
		QINGJIAN_SETTINGS_LOOK=$look "$settings" --config "$work/settings.toml" --png "$work/settings" >/dev/null 2>&1
		cwebp -quiet -q 92 "$work/settings/01.png" -o "$assets/settings-$look-$locale.webp"
	done
done

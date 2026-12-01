/** 站点级共享状态：系统减弱动效偏好、当前弹窗。 */
class UiState {
	/** 系统 prefers-reduced-motion */
	reducedMotion = $state(false);
	/** 当前打开的弹窗标识，null 表示关闭 */
	modal = $state<string | null>(null);
}

export const ui = new UiState();

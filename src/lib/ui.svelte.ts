/** 站点级共享状态：系统减弱动效偏好。 */
class UiState {
	/** 系统 prefers-reduced-motion */
	reducedMotion = $state(false);
}

export const ui = new UiState();

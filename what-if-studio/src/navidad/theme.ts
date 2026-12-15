export const NAV_FPS = 30;
export const NAV_WIDTH = 1080;
export const NAV_HEIGHT = 1920;
export const NAV_VIDEO_SEC = 103.6; // source trimmed before the CapCut end card (black at 103.63 s)
export const NAV_OUTRO_SEC = 6.4;
export const NAV_TOTAL_SEC = NAV_VIDEO_SEC + NAV_OUTRO_SEC; // 110
export const NAV_VIDEO_FRAMES = Math.round(NAV_VIDEO_SEC * NAV_FPS); // 3108
export const NAV_TOTAL_FRAMES = Math.round(NAV_TOTAL_SEC * NAV_FPS); // 3300
export const NAV_HOOK_END_SEC = 4.2;
export const FG_TOP = 470; // 16:9 picture, full width (1080 x 608)
export const FG_H = 608;
export const s2f = (s: number) => Math.round(s * NAV_FPS);

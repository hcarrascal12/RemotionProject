export const NAV_FPS = 30;
export const NAV_WIDTH = 1080;
export const NAV_HEIGHT = 1920;
// Clip "Que me regales una bicicleta" (Jeremy, 5.2 s) is spliced in at 70.6 s, before the bracelet-kit girl.
export const NAV_INSERT_AT = 70.6;
export const NAV_INSERT_SEC = 5.2;
export const NAV_OVERLAY_FROM = 88 + NAV_INSERT_SEC; // the source's own WhatsApp box starts at ~89 s of the original
export const NAV_BASE_VIDEO_SEC = 103.6; // source trimmed before the CapCut end card (black at 103.63 s)
export const NAV_VIDEO_SEC = NAV_BASE_VIDEO_SEC + NAV_INSERT_SEC;
export const NAV_OUTRO_SEC = 6.4;
export const NAV_TOTAL_SEC = NAV_VIDEO_SEC + NAV_OUTRO_SEC;
export const NAV_VIDEO_FRAMES = Math.round(NAV_VIDEO_SEC * NAV_FPS); // 3108
export const NAV_TOTAL_FRAMES = Math.round(NAV_TOTAL_SEC * NAV_FPS);
export const NAV_HOOK_END_SEC = 4.2;
export const FG_TOP = 470; // 16:9 picture, full width (1080 x 608)
export const FG_H = 608;
export const s2f = (s: number) => Math.round(s * NAV_FPS);

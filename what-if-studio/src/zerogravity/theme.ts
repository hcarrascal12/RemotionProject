export const ZG_FPS = 30;
export const ZG_VIDEO_END_SEC = 58.3; // CapCut end card (black) starts at 58.37 s
export const ZG_VIDEO_FRAMES = Math.round(ZG_VIDEO_END_SEC * ZG_FPS); // 1749
export const ZG_OUTRO_START_SEC = 57.8;
export const ZG_TOTAL_SEC = 62.5;
export const ZG_TOTAL_FRAMES = Math.round(ZG_TOTAL_SEC * ZG_FPS); // 1875
export const ZG_HOOK_END_SEC = 4.8;

// Short clips of the source that come letterboxed with white bars. Pixels are in the source's 1280-high frame.
// During these, the video is clipped to its real picture and a blurred copy fills the rest.
export const WHITE_BARS = [
  { from: 27.5, to: 28.65, top: 160, bottom: 170 },
  { from: 37.2, to: 38.25, top: 160, bottom: 170 },
  { from: 52.1, to: 52.45, top: 0, bottom: 130 },
  { from: 55.0, to: 56.1, top: 300, bottom: 285 },
];

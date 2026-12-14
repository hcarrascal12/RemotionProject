export const ZG_FPS = 30;
export const ZG_VIDEO_END_SEC = 58.3; // CapCut end card (black) starts at 58.37 s
export const ZG_VIDEO_FRAMES = Math.round(ZG_VIDEO_END_SEC * ZG_FPS); // 1749
export const ZG_OUTRO_START_SEC = 57.8;
export const ZG_TOTAL_SEC = 63.3;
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

// Voice-over (public/zerogravity-voz.mp3, one continuous take cleaned with ffmpeg). Each phrase is cut at a real
// silence and placed on its scene. src = [cutStart, cutEnd] in the recording, at = where cutStart lands in the film
// (seconds), speech = [start, end] of the spoken part once placed (used to duck the music).
export const VOICE_SEGMENTS = [
  { src: [0, 7.36], at: 0, speech: [0.6, 6.4] },
  { src: [7.36, 13.825], at: 7.36, speech: [8.3, 13.4] }, // "íbamos" removed from the recording
  { src: [13.825, 22.475], at: 14.15, speech: [14.9, 22.3] },
  { src: [22.475, 28.475], at: 22.16, speech: [22.7, 27.8] },
  { src: [28.475, 33.775], at: 28.88, speech: [29.2, 33.8] },
  { src: [33.775, 42.375], at: 35.25, speech: [35.6, 43.2] },
  { src: [42.375, 46.945], at: 43.88, speech: [44.5, 47.8] },
  { src: [46.945, 50.075], at: 48.76, speech: [49.4, 51.5] },
  { src: [50.075, 52.925], at: 57.54, speech: [57.9, 60.2] },
  { src: [52.925, 55.875], at: 60.21, speech: [60.5, 62.8] },
] as const;

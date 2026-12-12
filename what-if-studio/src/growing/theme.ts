import { loadFont as loadJakarta } from '@remotion/google-fonts/PlusJakartaSans';
import { loadFont as loadDMSans } from '@remotion/google-fonts/DMSans';

export const COLORS = {
  navy: '#14284B',
  navyLight: '#1E3A6D',
  sky: '#5BB5E5',
  cream: '#FAFBFD',
  gold: '#F4B942',
  green: '#22C55E',
} as const;

// Plus Jakarta Sans: titles / UI. DM Sans: subtitles.
const jakarta = loadJakarta('normal', { weights: ['600', '700', '800'], subsets: ['latin'] });
const dm = loadDMSans('normal', { weights: ['500', '700'], subsets: ['latin'] });
export const FONT_TITLE = jakarta.fontFamily;
export const FONT_SUB = dm.fontFamily;

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const VIDEO_CUT_SEC = 55.0; // CapCut end card starts after this
export const TOTAL_SEC = 59.0;
export const TOTAL_FRAMES = Math.round(TOTAL_SEC * FPS); // 1770
export const VIDEO_FRAMES = Math.round(VIDEO_CUT_SEC * FPS); // 1650
export const OUTRO_START_SEC = 54.5;
export const OUTRO_FADE_FRAMES = 15;
export const sec = (s: number) => Math.round(s * FPS);

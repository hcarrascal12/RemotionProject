// 35 s cut of the Navidad reel for paid promotion. Built by tools/make_navidad_corto.sh from navidad-v2.mp4.
export const CORTO_FPS = 30;
export const CORTO_VIDEO_SEC = 29.0; // 5 clips, see the script
export const CORTO_OUTRO_SEC = 6.4;
export const CORTO_VIDEO_FRAMES = Math.round(CORTO_VIDEO_SEC * CORTO_FPS); // 870
export const CORTO_TOTAL_FRAMES = CORTO_VIDEO_FRAMES + Math.round(CORTO_OUTRO_SEC * CORTO_FPS); // 1062
// From here on the source shows its own "Comunícate con nosotros" box at the bottom: captions move up.
export const CORTO_OVERLAY_FROM = 25.4;
export const CORTO_HOOK_END_SEC = 4.2;
export const CORTO_WHATSAPP = '319 325 8780';

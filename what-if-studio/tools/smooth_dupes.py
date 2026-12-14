"""Fill duplicated (stuttering) frames of a CFR video with optical-flow in-betweens, keeping timing and audio.
Usage: python3 tools/smooth_dupes.py in.mp4 out.mp4
"""
import subprocess, sys
import numpy as np
import cv2

src, dst = sys.argv[1], sys.argv[2]
W, H = 720, 1280
read = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], stdout=subprocess.PIPE)
frames = []
while True:
    b = read.stdout.read(W * H * 3)
    if len(b) < W * H * 3:
        break
    frames.append(np.frombuffer(b, np.uint8).reshape(H, W, 3))
n = len(frames)
small = [cv2.cvtColor(cv2.resize(f, (90, 160)), cv2.COLOR_BGR2GRAY).astype(np.int16) for f in frames]
dup = [False] + [float(np.abs(small[i] - small[i - 1]).mean()) < 0.35 for i in range(1, n)]
cut = lambda a, b: float(np.abs(small[a] - small[b]).mean()) > 25  # scene change: do not blend

out = subprocess.Popen(
    ["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "30", "-i", "-", "-i", src,
     "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-crf", "14", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "copy", "-shortest", dst],
    stdin=subprocess.PIPE,
)
gray = lambda f: cv2.cvtColor(cv2.resize(f, (360, 640)), cv2.COLOR_BGR2GRAY)
fixed = 0
i = 0
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
while i < n:
    if not dup[i]:
        out.stdin.write(frames[i].tobytes())
        i += 1
        continue
    # run of duplicates [i, j) after unique frame p=i-1; next unique frame is j
    p = i - 1
    j = i
    while j < n and dup[j]:
        j += 1
    if j >= n or cut(p, j):
        for k in range(i, j):
            out.stdin.write(frames[p].tobytes())
        i = j
        continue
    A, B = frames[p], frames[j]
    fwd = cv2.resize(cv2.calcOpticalFlowFarneback(gray(A), gray(B), None, 0.5, 4, 25, 3, 7, 1.5, 0), (W, H)) * 2
    bwd = cv2.resize(cv2.calcOpticalFlowFarneback(gray(B), gray(A), None, 0.5, 4, 25, 3, 7, 1.5, 0), (W, H)) * 2
    span = j - p
    for k in range(i, j):
        t = (k - p) / span
        wa = cv2.remap(A, xx - fwd[..., 0] * t, yy - fwd[..., 1] * t, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        wb = cv2.remap(B, xx - bwd[..., 0] * (1 - t), yy - bwd[..., 1] * (1 - t), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        out.stdin.write(cv2.addWeighted(wa, 1 - t, wb, t, 0).tobytes())
        fixed += 1
    i = j
out.stdin.close()
out.wait()
print(f"frames {n}, interpolated {fixed}")

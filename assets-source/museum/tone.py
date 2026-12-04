"""Apply the browser's display transform to a scene-linear Cycles frame.

  python assets-source/museum/tone.py <frame.npy> <out.png> [exposure] [saturation]

author_museum.py (render=k0,...) writes <frame.npy>. The curve is three.js ACESFilmicToneMapping and
the grade is GRADE_SHADER in components/astra/materials.ts, so a Cycles frame and a browser capture
can be compared directly. Exposure and saturation follow the visitor (scene.ts, place()):
k0 and k1 1.0 / 1.1, k2 1.09 / 1.1, k4 1.95 / 0.95.
"""

import sys
import numpy as np
from PIL import Image

IN = np.array([[0.59719, 0.35458, 0.04823], [0.076, 0.90834, 0.01566], [0.0284, 0.13383, 0.83777]])
OUT = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
GAIN, LIFT, CONTRAST, VIGNETTE = (1.0, 0.968, 0.958), (0.006, 0.003, 0.002), 1.4, 0.3


def aces(c):
    v = (c / 0.6) @ IN.T
    return np.clip(((v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081)) @ OUT.T, 0, 1)


def srgb(x):
    return np.where(x <= 0.0031308, x * 12.92, 1.055 * np.maximum(x, 1e-9) ** (1 / 2.4) - 0.055)


def grade(c, saturation):
    c = c * np.array(GAIN) + np.array(LIFT) * (1 - c)
    lum = (c @ np.array([0.2126, 0.7152, 0.0722]))[..., None]
    c = lum + (c - lum) * saturation
    c = c + (c * c * (3 - 2 * c) - c) * (CONTRAST - 1)
    h, w = c.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    return np.clip(c * (1 - VIGNETTE * ((xx / w - 0.5) ** 2 + (yy / h - 0.5) ** 2)[..., None]), 0, 1)


if __name__ == "__main__":
    src, dst = sys.argv[1:3]
    exposure = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
    saturation = float(sys.argv[4]) if len(sys.argv) > 4 else 1.1
    frame = np.nan_to_num(np.load(src).astype(np.float64)) * exposure
    Image.fromarray((grade(srgb(aces(frame)), saturation) * 255 + 0.5).astype(np.uint8)).save(dst)

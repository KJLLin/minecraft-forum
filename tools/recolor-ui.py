"""Recolour the imported Minecraft GUI sprites for the dark theme.

The upstream textures only exist in the light-grey GUI palette, so the night
theme would get white bevels. This remaps that palette 1:1 to the site's dark
tokens while keeping every pixel of the original layout/shape.

Run: python3 tools/recolor-ui.py
"""
import os
from PIL import Image

SRC = "public/ui/mc"
OUT = "public/ui/mc"

# The GUI sprites are greyscale with per-pixel noise, so an exact-colour lookup
# would leave half the noise untouched. Remap by luminance instead:
# out = v * GAIN + OFFSET, which keeps the bevel contrast and the grain.
GAIN = 0.42
OFFSET = 10
TINT = (0, 0, 6)  # nudge towards the site's blue-grey

FILES = [
    "slot",
    "transparent-slot",
    "raised-slot",
    "raised-slot-hover",
    "raised-slot-active",
    "transparent-raised-slot",
    "button-border",
    "button-border-hover",
    "button-border-active",
    "button-inside",
    "button-inside-hover",
    "button-inside-active",
    "scroll-thumb",
    "scroll-thumb-active",
    "achievement-panel",
    "anvil-textbox",
    "anvil-textbox-active",
]


def remap(path, out):
    im = Image.open(path).convert("RGBA")
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            v = (r * 299 + g * 587 + b * 114) // 1000
            nv = max(0, min(255, int(v * GAIN + OFFSET)))
            px[x, y] = (
                max(0, min(255, nv + TINT[0])),
                max(0, min(255, nv + TINT[1])),
                max(0, min(255, nv + TINT[2])),
                a,
            )
    im.save(out, optimize=True)


def main():
    n = 0
    for name in FILES:
        src = f"{SRC}/{name}.png"
        if os.path.exists(src):
            remap(src, f"{OUT}/{name}-night.png")
            n += 1
    print(f"night recolours written: {n}")


if __name__ == "__main__":
    main()

"""Render 64x64 isometric block item icons from the 16x16 block textures."""
import os
from PIL import Image

TEX = "public/textures/mc"
OUT = "public/blocks"
S = 64
SRC = 16

# Each icon: (top texture, side texture) — original 16x16 block textures
ICONS = {
    "gold_block": ("gold-block", "gold-block"),
    "grass": ("grass-side", "grass-side"),
    "bricks": ("brick", "brick"),
    "redstone_block": ("redstone-block", "redstone-block"),
    "crafting_table": ("crafting-table-top", "crafting-table-side"),
    "lapis_block": ("lapis-block", "lapis-block"),
    "bookshelf": ("bookshelf", "bookshelf"),
    "wool_blue": ("wool-blue", "wool-blue"),
    "emerald_block": ("emerald-block", "emerald-block"),
    "stone": ("stone", "stone"),
}

# Parallelogram faces: origin + two edge vectors, in output pixels.
FACES = {
    "top":   ((4, 18), (28, 14), (28, -14), 1.05),
    "left":  ((4, 18), (28, 14), (0, 28), 0.66),
    "right": ((32, 32), (28, -14), (0, 28), 0.82),
}


def shade(px, k):
    return tuple(min(255, max(0, int(c * k))) for c in px[:3]) + (255,)


def render(top_name, side_name):
    top = Image.open(f"{TEX}/{top_name}.png").convert("RGB").load()
    side = Image.open(f"{TEX}/{side_name}.png").convert("RGB").load()
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    out = img.load()
    for key, (o, a, b, k) in FACES.items():
        ox, oy = o
        ax, ay = a
        bx, by = b
        det = ax * by - ay * bx
        src = top if key == "top" else side
        # bounding box of the parallelogram
        xs = [ox, ox + ax, ox + bx, ox + ax + bx]
        ys = [oy, oy + ay, oy + by, oy + ay + by]
        for y in range(max(0, min(ys)), min(S - 1, max(ys)) + 1):
            for x in range(max(0, min(xs)), min(S - 1, max(xs)) + 1):
                dx, dy = x - ox, y - oy
                u = (dx * by - dy * bx) / det
                v = (ax * dy - ay * dx) / det
                if 0 <= u < 1 and 0 <= v < 1:
                    sx = min(SRC - 1, int(u * SRC))
                    sy = min(SRC - 1, int(v * SRC))
                    out[x, y] = shade(src[sx, sy], k)
    return img


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, (top, side) in ICONS.items():
        render(top, side).save(f"{OUT}/{name}.png", optimize=True)
    print(f"block icons written: {len(ICONS)}")


if __name__ == "__main__":
    main()

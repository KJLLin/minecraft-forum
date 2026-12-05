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
    "grass": ("grass-top", "grass-side"),
    "bricks": ("brick", "brick"),
    "redstone_block": ("redstone-block", "redstone-block"),
    "crafting_table": ("crafting-table-top", "crafting-table-side"),
    "lapis_block": ("lapis-block", "lapis-block"),
    "bookshelf": ("bookshelf", "bookshelf"),
    "wool_blue": ("wool-blue", "wool-blue"),
    "emerald_block": ("emerald-block", "emerald-block"),
    "stone": ("stone", "stone"),
}

# grass_block_top is greyscale in vanilla — the game tints it per biome.
TINT = {"grass-top": (0x91, 0xBD, 0x59)}

# Parallelogram faces: origin + two edge vectors, in output pixels.
FACES = {
    "top":   ((4, 18), (28, 14), (28, -14), 1.05),
    "left":  ((4, 18), (28, 14), (0, 28), 0.66),
    "right": ((32, 32), (28, -14), (0, 28), 0.82),
}


def shade(px, k):
    return tuple(min(255, max(0, int(c * k))) for c in px[:3]) + (255,)


def load(name):
    im = Image.open(f"{TEX}/{name}.png").convert("RGB")
    tint = TINT.get(name)
    if tint:
        px = im.load()
        for y in range(im.height):
            for x in range(im.width):
                r, g, b = px[x, y]
                px[x, y] = (r * tint[0] // 255, g * tint[1] // 255, b * tint[2] // 255)
    return im.load()


def render(top_name, side_name):
    top = load(top_name)
    side = load(side_name)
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

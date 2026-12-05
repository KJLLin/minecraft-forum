"""Generate Minecraft-style GUI chrome sprites for 9-slice borders.

The reference Minecraft GUI is built from small textures stretched with
`border-image`, not from stacked box-shadows: a 1px black outline, a bright
top-left highlight, a dark bottom-right shadow, then the fill. Doing the same
here keeps frames crisp at any size and lets one sprite serve every panel.

Run: python3 tools/gen-gui.py
"""
import os
from PIL import Image

OUT = "public/ui"
S = 24          # sprite size, 4px border ring on each side
SLICE = 4

THEMES = {
    "night": {
        "outline": "#05050a",
        "hi": "#5c5c70",
        "hi2": "#3b3b49",
        "lo": "#101018",
        "lo2": "#1b1b23",
        "fill": "#2b2b34",
        "slot_hi": "#0d0d12",
        "slot_lo": "#454555",
        "slot_fill": "#1b1b22",
    },
    "day": {
        "outline": "#2b2b2b",
        "hi": "#ffffff",
        "hi2": "#dedede",
        "lo": "#7a7a7a",
        "lo2": "#a6a6a6",
        "fill": "#c6c6c6",
        "slot_hi": "#8b8b8b",
        "slot_lo": "#ffffff",
        "slot_fill": "#8b8b8b",
    },
}


def rgb(h):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 255)


def raised(theme):
    """Panel sprite: black outline, light top-left, dark bottom-right, flat fill."""
    img = Image.new("RGBA", (S, S), rgb(theme["fill"]))
    px = img.load()
    for i in range(S):
        px[i, 0] = px[0, i] = rgb(theme["outline"])
        px[i, S - 1] = px[S - 1, i] = rgb(theme["outline"])
        px[i, 1] = px[1, i] = rgb(theme["hi"])
        px[i, 2] = px[2, i] = rgb(theme["hi2"])
        px[i, S - 2] = px[S - 2, i] = rgb(theme["lo"])
        px[i, S - 3] = px[S - 3, i] = rgb(theme["lo2"])
    # corner cleanup so the ring reads as a single bevel
    for x, y in [(1, 1), (S - 2, 1), (1, S - 2), (S - 2, S - 2)]:
        px[x, y] = rgb(theme["hi"])
    return img


def inset(theme):
    """Slot sprite: outline, shadow on top-left, highlight on bottom-right."""
    img = Image.new("RGBA", (S, S), rgb(theme["slot_fill"]))
    px = img.load()
    for i in range(S):
        px[i, 0] = px[0, i] = rgb(theme["outline"])
        px[i, S - 1] = px[S - 1, i] = rgb(theme["outline"])
        px[i, 1] = px[1, i] = rgb(theme["slot_hi"])
        px[i, 2] = px[2, i] = rgb(theme["slot_hi"])
        px[i, S - 2] = px[S - 2, i] = rgb(theme["slot_lo"])
        px[i, S - 3] = px[S - 3, i] = rgb(theme["slot_lo"])
    return img


def frame(theme, mode="raised"):
    """Transparent-centre border, so a button keeps its own background colour."""
    img = raised(theme) if mode == "raised" else inset(theme)
    px = img.load()
    for y in range(SLICE, S - SLICE):
        for x in range(SLICE, S - SLICE):
            px[x, y] = (0, 0, 0, 0)
    return img


def alpha_frame():
    """Same bevel, but only white/black alphas, so it sits on any fill colour."""
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    px = img.load()
    ring = {
        0: (0, 0, 0, 140),
        1: (255, 255, 255, 120),
        2: (255, 255, 255, 52),
        S - 3: (0, 0, 0, 64),
        S - 2: (0, 0, 0, 110),
        S - 1: (0, 0, 0, 140),
    }
    for i in range(S):
        for idx, col in ring.items():
            px[i, idx] = col
            px[idx, i] = col
    return img


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, theme in THEMES.items():
        raised(theme).save(f"{OUT}/panel-{name}.png", optimize=True)
        inset(theme).save(f"{OUT}/slot-{name}.png", optimize=True)
        frame(theme, "raised").save(f"{OUT}/frame-{name}.png", optimize=True)
        frame(theme, "inset").save(f"{OUT}/frame-inset-{name}.png", optimize=True)
    alpha_frame().save(f"{OUT}/frame-alpha.png", optimize=True)
    print("gui sprites written: 9")


if __name__ == "__main__":
    main()

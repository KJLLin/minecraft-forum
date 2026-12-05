"""Generate 16x16 pixel textures for the forum UI (deterministic, seeded).

Everything is drawn from a 4-5 colour palette so the tiles read like
Minecraft blocks when upscaled with image-rendering: pixelated.
"""
import random
from PIL import Image


def rgb(h):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))

OUT = "public/textures"
S = 16

PALETTES = {
    "dirt":       ["#4b3322", "#5e4029", "#74502f", "#8a6039", "#9c6d43"],
    "grass":      ["#4c7a2c", "#5a8a34", "#699c3d", "#79ae48", "#8bc255"],
    "stone":      ["#5d5d5d", "#6e6e6e", "#7f7f7f", "#8f8f8f", "#9e9e9e"],
    "cobble":     ["#4b4b4b", "#5f5f5f", "#747474", "#8a8a8a", "#a0a0a0"],
    "planks":     ["#6b4a2b", "#825c36", "#96693d", "#a97a48", "#bb8a55"],
    "deepslate":  ["#2c2c31", "#35353b", "#3f3f45", "#4a4a51", "#55555c"],
    "obsidian":   ["#0d0a16", "#141020", "#1c162b", "#241c38", "#33254f"],
    "sand":       ["#a8955f", "#bdab72", "#cebd86", "#ddcd99", "#eadfb2"],
    "netherrack": ["#4a1a1a", "#5c2222", "#6e2a2a", "#7f3434", "#94403f"],
    "endstone":   ["#8f8d63", "#a3a174", "#b6b486", "#c9c79a", "#dcdbb0"],
    "water":      ["#1f4a72", "#2a5c8a", "#356ea3", "#4080bb", "#4c93d1"],
    "bedrock":    ["#1a1a1a", "#262626", "#333333", "#414141", "#525252"],
}

def tile(name, palette, seed, clusters=6):
    rnd = random.Random(seed)
    img = Image.new("RGB", (S, S))
    px = img.load()
    base = palette[2]
    for y in range(S):
        for x in range(S):
            px[x, y] = rgb(base)
    # soft noise
    for y in range(S):
        for x in range(S):
            if rnd.random() < 0.45:
                px[x, y] = rgb(palette[rnd.choice([1, 2, 3])])
    # blocky clusters
    for _ in range(clusters):
        cx, cy = rnd.randrange(S), rnd.randrange(S)
        w, h = rnd.choice([2, 3, 4]), rnd.choice([2, 3])
        col = rgb(palette[rnd.choice([0, 1, 3, 4])])
        for y in range(cy, min(cy + h, S)):
            for x in range(cx, min(cx + w, S)):
                px[x, y] = col
    # a few single specks
    for _ in range(10):
        px[rnd.randrange(S), rnd.randrange(S)] = rgb(palette[rnd.choice([0, 4])])
    return img

def cobble(seed):
    rnd = random.Random(seed)
    img = Image.new("RGB", (S, S), rgb("#5f5f5f"))
    px = img.load()
    cells = [(0, 0, 7, 7), (8, 0, 7, 4), (8, 5, 7, 5), (8, 10, 7, 5),
             (0, 8, 5, 3), (5, 8, 3, 7), (0, 11, 4, 4)]
    cols = ["#6e6e6e", "#7f7f7f", "#8f8f8f", "#9e9e9e"]
    for (x0, y0, w, h) in cells:
        c = rnd.choice(cols)
        for y in range(y0, min(y0 + h, S)):
            for x in range(x0, min(x0 + w, S)):
                px[x, y] = rgb(c)
        for x in range(x0, min(x0 + w, S)):
            px[x, y0] = rgb("#4b4b4b")
        for y in range(y0, min(y0 + h, S)):
            px[x0, y] = rgb("#3f3f3f")
    return img

def planks(seed):
    rnd = random.Random(seed)
    img = Image.new("RGB", (S, S), rgb("#96693d"))
    px = img.load()
    for row in range(4):
        y0 = row * 4
        c = ["#8a5f36", "#96693d", "#a2734５".replace("５","4"), "#a97a48"][row % 4]
        for y in range(y0, y0 + 4):
            for x in range(S):
                px[x, y] = rgb(c)
        for x in range(S):
            px[x, y0] = rgb("#6b4a2b")
        for _ in range(6):
            px[rnd.randrange(S), y0 + rnd.randrange(1, 4)] = rgb("#bb8a55")
        seam = 4 if row % 2 == 0 else 11
        for y in range(y0, min(y0 + 4, S)):
            px[seam, y] = rgb("#5e402a")
    return img

def grass_top(seed):
    img = tile("grass", PALETTES["grass"], seed, clusters=4)
    px = img.load()
    for x in range(S):
        px[x, rnd0(seed, x)] = rgb("#3f6b24")
    return img

def rnd0(seed, x):
    return (seed * 7919 + x * 104729) % 3

def main():
    tiles = {
        "dirt": tile("dirt", PALETTES["dirt"], 11),
        "grass_top": grass_top(23),
        "grass_side": tile("dirt", PALETTES["dirt"], 31),
        "stone": tile("stone", PALETTES["stone"], 41),
        "cobble": cobble(53),
        "planks": planks(61),
        "deepslate": tile("deepslate", PALETTES["deepslate"], 71),
        "obsidian": tile("obsidian", PALETTES["obsidian"], 83, clusters=3),
        "sand": tile("sand", PALETTES["sand"], 97),
        "netherrack": tile("netherrack", PALETTES["netherrack"], 101),
        "endstone": tile("endstone", PALETTES["endstone"], 103),
        "water": tile("water", PALETTES["water"], 107, clusters=8),
        "bedrock": tile("bedrock", PALETTES["bedrock"], 109),
    }
    for name, img in tiles.items():
        img.save(f"{OUT}/{name}.png", optimize=True)

    # grass_side = dirt with a grass strip on top
    side = tiles["grass_side"].copy()
    px = side.load()
    for x in range(S):
        depth = 2 + (x * 5 + 3) % 3
        for y in range(depth):
            px[x, y] = rgb(["#4c7a2c", "#5a8a34", "#699c3d"][(x + y) % 3])
    side.save(f"{OUT}/grass_side.png", optimize=True)

    # favicon: a small grass block
    icon = Image.new("RGB", (32, 32))
    icon.paste(tiles["grass_top"].resize((32, 12), Image.NEAREST), (0, 0))
    icon.paste(side.resize((32, 20), Image.NEAREST), (0, 12))
    icon.save("public/favicon.png", optimize=True)
    icon.resize((180, 180), Image.NEAREST).save("public/apple-touch-icon.png", optimize=True)
    print("textures written")

if __name__ == "__main__":
    main()

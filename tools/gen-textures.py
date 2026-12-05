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
    "gold":       ["#8a6a10", "#b28a16", "#d6ab25", "#efc94c", "#ffe680"],
    "iron":       ["#8f8f8f", "#a8a8a8", "#c2c2c2", "#d8d8d8", "#ececec"],
    "diamond":    ["#1d6b6b", "#2a8f8c", "#37b3ad", "#55d6cd", "#8ff3ea"],
    "redstone":   ["#5a0f0f", "#7d1717", "#a02323", "#c73333", "#e85252"],
    "lapis":      ["#163a7a", "#1f4f9c", "#2b66bd", "#3d80d8", "#6aa6f2"],
    "emerald":    ["#0e5b35", "#147a47", "#1d9c5b", "#2fc274", "#63e39c"],
    "brick":      ["#6e2f28", "#8a3b30", "#a34a3b", "#bd5b48", "#d4725c"],
    "oak":        ["#3d2a1a", "#54402a", "#6b5236", "#806543", "#967a52"],
    "leaf":       ["#22491a", "#2d5c21", "#3a722a", "#4a8a35", "#63a548"],
    "glass":      ["#7fa8b8", "#9dc3d1", "#bcdae4", "#d6edf4", "#effcff"],
    "wool_blue":  ["#2a3f6b", "#35507f", "#416194", "#4f73a8", "#6489bc"],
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

def bricks(seed):
    rnd = random.Random(seed)
    img = Image.new("RGB", (S, S), rgb("#b9a79a"))
    px = img.load()
    rows = [(0, 3), (4, 7), (8, 11), (12, 15)]
    cols = ["#8a3b30", "#a34a3b", "#bd5b48", "#7a332b"]
    for i, (y0, y1) in enumerate(rows):
        offset = 0 if i % 2 == 0 else 4
        for x in range(S):
            if (x + offset) % 8 == 0:
                continue
            c = rnd.choice(cols)
            for y in range(y0, y1 + 1):
                px[x, y] = rgb(c)
        for x in range(S):
            px[x, y0] = rgb("#5c2620") if x % 8 else rgb("#b9a79a")
    return img

def metal(palette, seed):
    img = tile("metal", palette, seed, clusters=4)
    px = img.load()
    # bevel the plate so it reads as a solid metal block face
    for x in range(S):
        px[x, 0] = rgb(palette[4])
        px[x, S - 1] = rgb(palette[0])
    for y in range(S):
        px[0, y] = rgb(palette[4])
        px[S - 1, y] = rgb(palette[0])
    for (x, y) in [(2, 2), (3, 2), (2, 3)]:
        px[x, y] = rgb(palette[4])
    return img

def gem(palette, seed):
    img = tile("gem", palette, seed, clusters=5)
    px = img.load()
    rnd = random.Random(seed + 7)
    for _ in range(6):
        x, y = rnd.randrange(2, S - 2), rnd.randrange(2, S - 2)
        px[x, y] = rgb(palette[4])
        px[x + 1, y] = rgb(palette[4])
        px[x, y + 1] = rgb(palette[3])
    return img

def log(seed):
    img = tile("log", PALETTES["oak"], seed, clusters=2)
    px = img.load()
    rnd = random.Random(seed + 3)
    for x in range(0, S, 3):
        shade = rnd.choice(["#3d2a1a", "#54402a", "#806543"])
        for y in range(S):
            if rnd.random() < 0.7:
                px[x, y] = rgb(shade)
    return img

def leaves(seed):
    img = tile("leaf", PALETTES["leaf"], seed, clusters=8)
    px = img.load()
    rnd = random.Random(seed + 5)
    for _ in range(14):
        px[rnd.randrange(S), rnd.randrange(S)] = rgb("#16340f")
    return img

def glass(seed):
    img = Image.new("RGB", (S, S), rgb("#bcdae4"))
    px = img.load()
    for x in range(S):
        px[x, 0] = rgb("#7fa8b8")
        px[x, S - 1] = rgb("#7fa8b8")
        px[0, x] = rgb("#7fa8b8")
        px[S - 1, x] = rgb("#7fa8b8")
    for i in range(3):
        for k in range(5):
            x = 3 + i * 4 + k
            y = 10 - k + i * 2
            if 0 <= x < S and 0 <= y < S:
                px[x, y] = rgb("#effcff")
    return img

def bookshelf(seed):
    img = planks(seed)
    px = img.load()
    rows = [(2, 6), (9, 13)]
    spines = ["#7a2f2f", "#3f5f7a", "#6b5a2f", "#4a6b3a", "#6b3a6b"]
    rnd = random.Random(seed + 11)
    for (y0, y1) in rows:
        for x in range(1, 15, 2):
            c = rnd.choice(spines)
            for y in range(y0, y1 + 1):
                px[x, y] = rgb(c)
                px[x + 1, y] = rgb("#d8c9a8") if y == y0 else rgb(c)
        for x in range(S):
            px[x, y0 - 1] = rgb("#3d2a1a")
            px[x, y1 + 1] = rgb("#3d2a1a")
    return img

def crafting_top(seed):
    img = planks(seed)
    px = img.load()
    for x in range(1, 15):
        px[x, 1] = rgb("#3d2a1a")
        px[x, 5] = rgb("#3d2a1a")
        px[x, 10] = rgb("#3d2a1a")
        px[x, 14] = rgb("#3d2a1a")
    for y in range(1, 15):
        px[1, y] = rgb("#3d2a1a")
        px[5, y] = rgb("#3d2a1a")
        px[10, y] = rgb("#3d2a1a")
        px[14, y] = rgb("#3d2a1a")
    # a few tool marks in the grid cells
    marks = [(2, 2, "#8f8f8f"), (11, 2, "#8a5f36"), (2, 11, "#c2c2c2"),
             (11, 11, "#a34a3b"), (6, 6, "#5a5a5a")]
    for x, y, c in marks:
        px[x, y] = rgb(c)
        px[x + 1, y] = rgb(c)
    return img

def furnace_front(seed):
    img = tile("stone", PALETTES["stone"], seed, clusters=5)
    px = img.load()
    for y in range(5, 13):
        for x in range(4, 12):
            px[x, y] = rgb("#2a2a2a")
    for y in range(6, 12):
        for x in range(5, 11):
            px[x, y] = rgb("#1a1a1a")
    for x in range(3, 13):
        px[x, 4] = rgb("#4a4a4a")
        px[x, 13] = rgb("#9e9e9e")
    return img

def chest_front(seed):
    img = planks(seed)
    px = img.load()
    for x in range(S):
        px[x, 7] = rgb("#3d2a1a")
        px[x, 8] = rgb("#3d2a1a")
        px[x, 0] = rgb("#3d2a1a")
        px[x, S - 1] = rgb("#3d2a1a")
    for y in range(6, 11):
        px[8, y] = rgb("#d6ab25")
        px[7, y] = rgb("#8a6a10")
    return img

def tnt(seed):
    img = Image.new("RGB", (S, S), rgb("#b23a2a"))
    px = img.load()
    rnd = random.Random(seed)
    for y in range(S):
        for x in range(S):
            if rnd.random() < 0.35:
                px[x, y] = rgb("#8f2a1e")
    for y in range(5, 11):
        for x in range(S):
            px[x, y] = rgb("#efe6d2")
    # T N T
    for x, y in [(3, 6), (3, 7), (3, 8), (4, 7), (8, 6), (8, 8), (9, 7), (10, 6), (10, 8), (11, 7), (3, 9), (10, 9)]:
        px[x, y] = rgb("#1a1a1a")
    for y in range(5, 11):
        px[0, y] = rgb("#7a1f16")
        px[S - 1, y] = rgb("#7a1f16")
    return img

def wool(palette, seed):
    img = tile("wool", palette, seed, clusters=10)
    return img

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
        "gold_block": metal(PALETTES["gold"], 113),
        "iron_block": metal(PALETTES["iron"], 127),
        "diamond_block": gem(PALETTES["diamond"], 131),
        "emerald_block": gem(PALETTES["emerald"], 137),
        "redstone_block": gem(PALETTES["redstone"], 139),
        "lapis_block": gem(PALETTES["lapis"], 149),
        "bricks": bricks(151),
        "oak_log": log(157),
        "oak_leaves": leaves(163),
        "glass": glass(167),
        "bookshelf": bookshelf(173),
        "crafting_table_top": crafting_top(179),
        "furnace_front": furnace_front(181),
        "chest_front": chest_front(191),
        "tnt_side": tnt(193),
        "wool_blue": wool(PALETTES["wool_blue"], 197),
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

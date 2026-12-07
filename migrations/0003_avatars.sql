-- 头像存为一张 PNG（data URL），空字符串表示「按用户名生成」。
-- 库里的头像是 8×8，上传的会压到 16×16，都是极小的 PNG。
ALTER TABLE users ADD COLUMN avatar TEXT NOT NULL DEFAULT '';

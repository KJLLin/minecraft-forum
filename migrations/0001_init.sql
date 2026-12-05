-- CraftForum — schema for Cloudflare D1 (SQLite)
PRAGMA foreign_keys = ON;

CREATE TABLE users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT NOT NULL,
  username_lower TEXT NOT NULL UNIQUE,
  email         TEXT,
  password_hash TEXT NOT NULL,
  salt          TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'user',      -- user | mod | admin
  xp            INTEGER NOT NULL DEFAULT 0,
  bio           TEXT NOT NULL DEFAULT '',
  signature     TEXT NOT NULL DEFAULT '',
  status        TEXT NOT NULL DEFAULT 'active',    -- active | muted | banned
  streak        INTEGER NOT NULL DEFAULT 0,
  last_checkin  TEXT,
  created_at    TEXT NOT NULL,
  last_seen_at  TEXT
);

CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  user_agent TEXT
);
CREATE INDEX idx_sessions_user ON sessions(user_id);

CREATE TABLE categories (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  slug       TEXT NOT NULL UNIQUE,
  name       TEXT NOT NULL,
  tagline    TEXT NOT NULL DEFAULT '',
  icon       TEXT NOT NULL DEFAULT 'grass',
  accent     TEXT NOT NULL DEFAULT '#7CB342',
  sort_order INTEGER NOT NULL DEFAULT 0,
  post_role  TEXT NOT NULL DEFAULT 'user'          -- user | mod | admin
);

CREATE TABLE threads (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id      INTEGER NOT NULL REFERENCES categories(id),
  author_id        INTEGER NOT NULL REFERENCES users(id),
  title            TEXT NOT NULL,
  body             TEXT NOT NULL,
  pinned           INTEGER NOT NULL DEFAULT 0,
  locked           INTEGER NOT NULL DEFAULT 0,
  deleted          INTEGER NOT NULL DEFAULT 0,
  views            INTEGER NOT NULL DEFAULT 0,
  reply_count      INTEGER NOT NULL DEFAULT 0,
  like_count       INTEGER NOT NULL DEFAULT 0,
  created_at       TEXT NOT NULL,
  updated_at       TEXT NOT NULL,
  last_activity_at TEXT NOT NULL
);
CREATE INDEX idx_threads_category ON threads(category_id, deleted, last_activity_at);
CREATE INDEX idx_threads_activity ON threads(deleted, last_activity_at);
CREATE INDEX idx_threads_author ON threads(author_id);

CREATE TABLE posts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  thread_id     INTEGER NOT NULL REFERENCES threads(id) ON DELETE CASCADE,
  author_id     INTEGER NOT NULL REFERENCES users(id),
  body          TEXT NOT NULL,
  quote_post_id INTEGER,
  deleted       INTEGER NOT NULL DEFAULT 0,
  like_count    INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);
CREATE INDEX idx_posts_thread ON posts(thread_id, deleted, created_at);
CREATE INDEX idx_posts_author ON posts(author_id);

CREATE TABLE likes (
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL,                       -- thread | post
  target_id   INTEGER NOT NULL,
  created_at  TEXT NOT NULL,
  PRIMARY KEY (user_id, target_type, target_id)
);
CREATE INDEX idx_likes_target ON likes(target_type, target_id);

CREATE TABLE notifications (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  actor_id   INTEGER,
  kind       TEXT NOT NULL,                        -- reply | quote | like | system
  thread_id  INTEGER,
  post_id    INTEGER,
  preview    TEXT NOT NULL DEFAULT '',
  read_at    TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_notifications_user ON notifications(user_id, read_at, created_at);

CREATE TABLE reports (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  reporter_id INTEGER NOT NULL REFERENCES users(id),
  target_type TEXT NOT NULL,
  target_id   INTEGER NOT NULL,
  reason      TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'open',
  created_at  TEXT NOT NULL
);
CREATE INDEX idx_reports_status ON reports(status, created_at);

INSERT INTO categories (slug, name, tagline, icon, accent, sort_order, post_role) VALUES
  ('announcements', '公告板', '版本更新、活动与站点规则', 'bell',     '#F2C94C', 1, 'mod'),
  ('general',       '综合讨论', '关于方块世界的一切',       'grass',    '#7CB342', 2, 'user'),
  ('builds',        '建筑与创造', '晒存档、求蓝图、聊光影',   'hammer',   '#C98A4B', 3, 'user'),
  ('redstone',      '红石与命令', '电路、农场与命令方块',     'torch',    '#E0503C', 4, 'user'),
  ('mods',          '模组与整合包', 'Fabric、NeoForge 与资源包', 'chest',  '#8E7CC3', 5, 'user'),
  ('servers',       '生存与服务器', '找服、开服、组队开荒',   'compass',  '#4AA3DF', 6, 'user'),
  ('help',          '求助答疑', '卡住了？这里有人拉你一把',   'book',     '#4AEDD9', 7, 'user'),
  ('offtopic',      '灌水闲聊', '除了方块，也可以聊点别的',   'chat',     '#3FDD6E', 8, 'user');

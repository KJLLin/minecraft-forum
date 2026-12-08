-- 注册必须填邮箱。email 列本来就存在（0001 时是可选的），
-- 这里补一个统一小写的副本用于大小写不敏感的唯一性检查，
-- 老账号留空，不强制补填，也不会被唯一索引卡住。
ALTER TABLE users ADD COLUMN email_lower TEXT;

UPDATE users SET email_lower = lower(trim(email))
WHERE email IS NOT NULL AND trim(email) <> '';

CREATE UNIQUE INDEX idx_users_email_lower ON users(email_lower)
WHERE email_lower IS NOT NULL AND email_lower <> '';

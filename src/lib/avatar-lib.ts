/**
 * 内置头像库：九张原图，放在 public/avatars/ 下，1080×1080 的 WebP，
 * 一个字节都没重编码——上传的那批图直接就是这个样子。
 * 库里只存路径（/avatars/xxx.webp），不把图摊进 JS bundle。
 *
 * 贴图版权归 Mojang，仅用于这个非商业粉丝站点的头像选择器。
 */
export interface AvatarStyle {
  /** Stable id, also the localStorage cache key. */
  id: string;
  name: string;
  /** 分组标签，选择器里用来分「默认皮肤 / 怪物 / 动物 / 方块」。 */
  tag: string;
  /** 头像文件路径，直接给 <img src> 用。 */
  src: string;
}

export const AVATAR_LIB: AvatarStyle[] = [
  { id: "green", name: "绿眼", tag: "默认皮肤", src: "/avatars/green.webp" },
  { id: "rose", name: "粉发", tag: "默认皮肤", src: "/avatars/rose.webp" },
  { id: "sheep", name: "羊", tag: "动物", src: "/avatars/sheep.webp" },
  { id: "table", name: "工作台", tag: "方块", src: "/avatars/table.webp" },
  { id: "ore", name: "钻石矿", tag: "方块", src: "/avatars/ore.webp" },
  { id: "steve", name: "史蒂夫", tag: "默认皮肤", src: "/avatars/steve.webp" },
  { id: "creeper", name: "苦力怕", tag: "怪物", src: "/avatars/creeper.webp" },
  { id: "pig", name: "猪", tag: "动物", src: "/avatars/pig.webp" },
  { id: "enderman", name: "末影人", tag: "怪物", src: "/avatars/enderman.webp" },
];

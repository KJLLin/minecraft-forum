/**
 * 内置头像库：九张原版贴图，缩放后原样保留像素，不做任何重绘。
 * 七张头脸在皮肤里本来就是 8×8；工作台和钻石矿石是 16×16 的方块贴图，
 * 工作台外面那圈纯黑底已经裁掉，只留方块本体。
 *
 * 贴图版权归 Mojang，仅用于这个非商业粉丝站点的头像选择器。
 * 数据以 PNG data URL 内联，存进数据库时不用再算一次。
 */
export interface AvatarStyle {
  /** Stable id, also the localStorage cache key. */
  id: string;
  name: string;
  /** 分组标签，选择器里用来分「默认皮肤 / 怪物 / 动物 / 方块」。 */
  tag: string;
  /** 8×8 或 16×16 PNG data URL，像素原样。 */
  png: string;
}

export const AVATAR_LIB: AvatarStyle[] = [
  { id: "green", name: "绿眼", tag: "默认皮肤", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAe0lEQVR42mM8PKnm26fPXHy83z59ZmBgYGBggLCZIBy4KBwwMeAALN8+fW5auhxNtC46koWLj/fItZdM88V2PItiYGDwkFr2L/HVkcm1jDPSfBRk5RgZWY+cOsHAwGBjZsHAwHD/0V2oHfsOnkRjQCUc7YwgDCd7cwgDAHioKzRy6fLwAAAAAElFTkSuQmCC" },
  { id: "rose", name: "粉发", tag: "默认皮肤", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAYklEQVR42mN82NLMgA2wYAoxMjMz/GdiQRdiYPj/9y8TJxsjMwPjn///HrW2wKUly8o52dgZIXbw6ujDJT5fucjAwMAE4RzesAaFwcQIlbANCEFh/PvPgqwdYjkDEyMjIxMAxuYbpwKcHtoAAAAASUVORK5CYII=" },
  { id: "sheep", name: "羊", tag: "动物", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAaklEQVR42mO8efMmAzbAxIADsDAwMNzet4qdixMu9PPbd1WnMIabN29ycXH9//9/y/TmLdOb////z8DAcPPmTcabN29i1cHEwMCg4xn789t3FyldFyndn9++63jGQu2AgPsvXiJbzojLuQBfhi2xRgP3vAAAAABJRU5ErkJggg==" },
  { id: "table", name: "工作台", tag: "方块", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAA+0lEQVR42rWSPU6CQRCG33d2I4WVMdgYKAnhDtpaeAElITYGwxWwIsEzgDFaaPy5g3bcwVAaI4VXkG9nLNYP+RYKiWGyyb7Z7Mw888Od7U2sYoIVzcfr7uJY4cPHhJqGCPSlyhaA1vnjb4ZA3+7emIoCyaFlp93bIEUkfZsMOoeejpSn0ZiUXIDEsHOg758FpB83M0IB0DS+0ABxMJ2hFhweRq+5GM+L5n4tLTpac68eP80LowDZv9u6lOQvSA1AEySIg01TJFIAeJeJcGFwsmQ1fLV8dvWcBVG1GH7WAxemJ5cvG7vltOjr3hGoi1V+OX/fb5nLJ7P2bf0G0OpmCho8BxQAAAAASUVORK5CYII=" },
  { id: "ore", name: "钻石矿", tag: "方块", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAA4ElEQVR42nWSoRmDMBCFH98X9HmYoGzAEBhMTU0Nq2QHDAZTU9Mh2ABUJPU3QSoOriGBqFySd/feD5m1FsdFRACYmYiYOTwEYMIiXSpWpZFairXuyqnXp3r+fTy9y+Uqs9aGd+mLaJnIoiiLcbiyerAkvVXAzGG5CTSW3HmXi0wfeZeHo7IUa8TnxJJGDDstTQvg9nlHgvMJ0kL2ykqgHyjN1b2aXwCwByAi7N5EaUKa5dRzkkFgiDdmNqdZNYNyW5pWuB2wepdjd1yMw1p3/wzT1usSazRQnZ//rYo//Q4/dVOMtE/mGh8AAAAASUVORK5CYII=" },
  { id: "steve", name: "史蒂夫", tag: "默认皮肤", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAV0lEQVR42mMMtxRlwAaYGHAAFgYGhtacDDTR6ikzGO8srcVplHJUU90CYQi/boGwclQTAwMDQseGrXsYGBgCvF1QLF+4cleAt0uAt8vClbsQlsPlkO0AANKEFt0hZmujAAAAAElFTkSuQmCC" },
  { id: "creeper", name: "苦力怕", tag: "怪物", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAfklEQVR42mN0WWzx4+0vBgYGBgYGDmE2OJsJzmJgYEBWwcTAwHBl8t0rk+9ChOBsJgj/64uvEManR58gWlkYGBh0cpU5hNnONl77/5/RaZ45xEAmDmE2BgaGMw3XPz358uXJ5zMN1yF2sMBN+Pf7P4pREI18cnwQAyE6GBgYAPDcQwnlYHGMAAAAAElFTkSuQmCC" },
  { id: "pig", name: "猪", tag: "动物", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAUUlEQVR42mN8viCAARtgYsABUCS4bHO5bHPRJeBCUMbHu3v//P6jmaX98e7ej3f3amZp//n95+PdvYwf7+4lYMf/xz/+P/4B57LAWYyyHMg6AFvXHqncz+WoAAAAAElFTkSuQmCC" },
  { id: "enderman", name: "末影人", tag: "怪物", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAATklEQVR42nWOsRHAMAwCsSt6lUyrEXNZQUPorCaF0ulMA80DSxKAzCQJoDOA3Ta1cVN4PTjhJcnMwuu1E15LUg90ZweS16p/fF7YjU/iA8kXJhx//HeZAAAAAElFTkSuQmCC" },
];

/**
 * 内置头像库：九张原版贴图，缩放后原样保留像素，不做任何重绘。
 * 七张头脸在皮肤里本来就是 8×8；工作台和钻石矿石是方块贴图，
 * 工作台这张原图的网格比 16 格细，按 64×64 还原才不走样，黑底和四角一并留着。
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
  /** 8×8 / 16×16 / 64×64 的 PNG data URL，像素原样。 */
  png: string;
}

export const AVATAR_LIB: AvatarStyle[] = [
  { id: "green", name: "绿眼", tag: "默认皮肤", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAe0lEQVR42mM8PKnm26fPXHy83z59ZmBgYGBggLCZIBy4KBwwMeAALN8+fW5auhxNtC46koWLj/fItZdM88V2PItiYGDwkFr2L/HVkcm1jDPSfBRk5RgZWY+cOsHAwGBjZsHAwHD/0V2oHfsOnkRjQCUc7YwgDCd7cwgDAHioKzRy6fLwAAAAAElFTkSuQmCC" },
  { id: "rose", name: "粉发", tag: "默认皮肤", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAYklEQVR42mN82NLMgA2wYAoxMjMz/GdiQRdiYPj/9y8TJxsjMwPjn///HrW2wKUly8o52dgZIXbw6ujDJT5fucjAwMAE4RzesAaFwcQIlbANCEFh/PvPgqwdYjkDEyMjIxMAxuYbpwKcHtoAAAAASUVORK5CYII=" },
  { id: "sheep", name: "羊", tag: "动物", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAaklEQVR42mO8efMmAzbAxIADsDAwMNzet4qdixMu9PPbd1WnMIabN29ycXH9//9/y/TmLdOb////z8DAcPPmTcabN29i1cHEwMCg4xn789t3FyldFyndn9++63jGQu2AgPsvXiJbzojLuQBfhi2xRgP3vAAAAABJRU5ErkJggg==" },
  { id: "table", name: "工作台", tag: "方块", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAADlklEQVR42u1azU4TURT+zumoJMS6MPEZSMMrFBJj2LIsYJDQhEDUvaauYc/KshGx4cfoExhCQvsKlfQ1NCEKtOe4mB8udKbTTplpB+emac7c6XTOz3fOd+6doWdPJ5HmwUj5yAzIDMgMSPmwfGdrm4sggRrmkSxXvroHsrc+J4ASSJ0pT/adDJUZWNk5dm6l8mXr5Q2FSATWSmV/kAgoBx2SQlzBnETwZKgs5q0oTJmhITQC4LHKABDyxsUV6aNJgEnxuH3ugSSOke+ckwKES8If64k9+eDvL8saPAeux0R+7X3VDvHem/lYfbz9et6FEJffVZ1s3Cp5+CH18V0IGFR1xFXGQL9v5AMiQGKjhRTiGskQAKwQgpCNSwC3ZVYTuM5Zb/RzoSiL4VlyMtzf19S7G81fnW+/dSJ70Ggl5vel4pQtrOycMCTVRCb/aSshpCD1J5AOWRFqthr3YhVWmJ9g/RxNBiujn9deSHCxz+nlUrHQPX9UPxNiQBZmepwFgNJsoVsn3xzbXZ/z5FW31wiPgFB04AXRnFCCEIqJa5MzgDR6ZSAdiyS+5wuaKDmQqAHDKBEEIY4HWlY0HB80znyMd3ubgLPXM19PWx0WgM10okhwsO40dAxAKFwPIZDDkTwqCIkhiEnArOJfpvxYXWnYnIkGIVkqTnerclhv2t4tzU7nRHyY2PXXog9Vy2G9lRiEuNvHpNfdf7f2XUwsd0UXSfIAJ/en976ViGVpkrUS6byXFZQDvVCkfNRourWfAREwSMRZqfFRoyld6kqHOefI306bArZ3IpxvlmglMRIPkIh7oZDnWjbA7vO3nvYA2mReDqFeu59ZDoz3iJIDrLIwU7C5wtzu9XqBpWJB6XbR/F7/eYWc+4Mpvw63lVQOgOG/3+91yD6dQkcJ5DmISWVkEIq2v3CrFxrHHOi95kp0RRbCA6ZaTH1GJtF9oTh6oWTXxCHLQglSsYebY4rAuD8fWK2egNL8fCA0bveUiaFsU5Kza0BC8lBJkjE4J1A2dj2U7faR0e7XgNpWyRYuKF+u7Ngm7W48T8apSlz++MOW943HrMsfDvsvo6mBFgd1/CnPAXdM6O/apv3iCL+q7Hkd6KeNuTtXpVw9ZhUh5HKobS67eJKhDDDeJBEljhn66BADaMsA3V7fOhmg0nECmBXs+Bs8knBSm/zlNlGRXjW42f9w8GEK1sQ8nhSe7UpkBmQGpHz8AyvyeP97h6lKAAAAAElFTkSuQmCC" },
  { id: "ore", name: "钻石矿", tag: "方块", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAA4ElEQVR42nWSoRmDMBCFH98X9HmYoGzAEBhMTU0Nq2QHDAZTU9Mh2ABUJPU3QSoOriGBqFySd/feD5m1FsdFRACYmYiYOTwEYMIiXSpWpZFairXuyqnXp3r+fTy9y+Uqs9aGd+mLaJnIoiiLcbiyerAkvVXAzGG5CTSW3HmXi0wfeZeHo7IUa8TnxJJGDDstTQvg9nlHgvMJ0kL2ykqgHyjN1b2aXwCwByAi7N5EaUKa5dRzkkFgiDdmNqdZNYNyW5pWuB2wepdjd1yMw1p3/wzT1usSazRQnZ//rYo//Q4/dVOMtE/mGh8AAAAASUVORK5CYII=" },
  { id: "steve", name: "史蒂夫", tag: "默认皮肤", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAV0lEQVR42mMMtxRlwAaYGHAAFgYGhtacDDTR6ikzGO8srcVplHJUU90CYQi/boGwclQTAwMDQseGrXsYGBgCvF1QLF+4cleAt0uAt8vClbsQlsPlkO0AANKEFt0hZmujAAAAAElFTkSuQmCC" },
  { id: "creeper", name: "苦力怕", tag: "怪物", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAfklEQVR42mN0WWzx4+0vBgYGBgYGDmE2OJsJzmJgYEBWwcTAwHBl8t0rk+9ChOBsJgj/64uvEManR58gWlkYGBh0cpU5hNnONl77/5/RaZ45xEAmDmE2BgaGMw3XPz358uXJ5zMN1yF2sMBN+Pf7P4pREI18cnwQAyE6GBgYAPDcQwnlYHGMAAAAAElFTkSuQmCC" },
  { id: "pig", name: "猪", tag: "动物", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAUUlEQVR42mN8viCAARtgYsABUCS4bHO5bHPRJeBCUMbHu3v//P6jmaX98e7ej3f3amZp//n95+PdvYwf7+4lYMf/xz/+P/4B57LAWYyyHMg6AFvXHqncz+WoAAAAAElFTkSuQmCC" },
  { id: "enderman", name: "末影人", tag: "怪物", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAATklEQVR42nWOsRHAMAwCsSt6lUyrEXNZQUPorCaF0ulMA80DSxKAzCQJoDOA3Ta1cVN4PTjhJcnMwuu1E15LUg90ZweS16p/fF7YjU/iA8kXJhx//HeZAAAAAElFTkSuQmCC" },
];

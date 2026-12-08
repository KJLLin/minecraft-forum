/**
 * 内置头像库：直接裁自 Minecraft 官方资源包里的实体贴图。
 * 每张头脸在皮肤里就是 8×8，切出来原样保留像素，不做任何重绘——
 * 所以这些脸和游戏里见到的一模一样。
 *
 * 贴图版权归 Mojang，仅用于这个非商业粉丝站点的头像选择器。
 * 数据以 PNG data URL 内联，存进数据库时不用再算一次。
 */
export interface AvatarStyle {
  /** Stable id, also the localStorage cache key. */
  id: string;
  name: string;
  /** 分组标签，选择器里用来分「默认皮肤 / 怪物 / 动物」。 */
  tag: string;
  /** 8×8 PNG data URL，裁自官方贴图。 */
  png: string;
}

export const AVATAR_LIB: AvatarStyle[] = [
  { id: "steve", name: "史蒂夫", tag: "默认皮肤", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAz0lEQVR42k3Mq24CQQCF4Z/NzCwtLLMVkD5ADcEQMHXF8gA8QU1fBl+CwJEmVQSBJQRDSCpqEMhmq2iyw2XvydYtHHlOzlfqPj3kAFUluM05yYiSDMucw6K4HatKUFYCYSvJ28szj4064t4hC06EcYoxPqPVhtL4tZ9r7XJnSwDCOC0kY3wsrV0GwymTdat4fmzbDIZTtHavAsDyawdAr9O8CpcgwDt4TOYLHEviWJL3zxnewePX9xHCzvk7pcRRwvfPnjhKsMuK4yWlVpH8A/g3V9IsCavzAAAAAElFTkSuQmCC" },
  { id: "alex", name: "爱丽克丝", tag: "默认皮肤", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAo0lEQVR42n2MPwqCcBzFP4r8iJRfToFINOgdGhu8iZ3Ag3SE7uANnNuc3RrEwcEUlRDh22AILj148P7wnlHer6J9j8+7Yud6dGWFslm1pWwAmAaAaqO172EB62oaYLrclsXzAVSYwFqqKME9nnAcjYqS5anOUxERCeJQmiKTpsgkiEMREanzVIymyIQ/MDfu1S38YR5brHlssfaHJTnrTdn3HV8c4UxRGXo16AAAAABJRU5ErkJggg==" },
  { id: "ari", name: "阿丽", tag: "默认皮肤", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAtUlEQVR42l2NsQqCYBhFjyn2DwYRf+DSVtHY1iq01BbS7CP0DLXYe7i4RLTVEvQYUS/g4BKEqARfk5Ld8VzuucZ22pNBv0tWfgDwvTnR5YyjbN55idVu22TlB9+b4+gOAMFiyfF2pShKLEfZBOsVSrtUUdol0B2iw4lWBf5Ts/3MFRGRoWlKEYdSxKEMTVNERPYzV4zXbiMAaty05I8EAOu3SO9PAPRkVA+sPE3qPz0ZNS1pwhf/kD0xLkd1uwAAAABJRU5ErkJggg==" },
  { id: "efe", name: "埃菲", tag: "默认皮肤", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAu0lEQVR42m2Ouw7BAABFD62+hyLpYGtMRGIx+wix8Qf+w8YmNpPZYqBLDVaLROIXBK0ubeOVGpp2cqebm5yTWxgPp4koSQDoqkYYRwD43pVK1aIIEEchqqxw925k8YO0FzO6nCxp1vY53W2cARA/rxd1c4OsGQDY5hbbBDCIgzA1DOY7XOeS613nQn+yRtV0CrPRIrHkFf9yffbSk+/oC8DheOJwPJFtsqIjhnGEZQoAdNqtnC5pAv7jxg8EGT76xmjqsQAAAABJRU5ErkJggg==" },
  { id: "kai", name: "凯", tag: "默认皮肤", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAiklEQVR42mP8/XbifwYGBgaGrz8ZGLjZGdABEzbJt2fvMLw9e4eBgYGBgYWBgQFF8vLsvQyCfFwMDAwMDIxWthAFyIIwGm4FI7skg2H5RoaUi7/hgikXfzMoZC6HmPLny6r/jxetY8AGZMItGZj+/3wOF5ix9gTDjLUnUBQxwrz5ZOVxDN0MDAwMALquLQRP5xGWAAAAAElFTkSuQmCC" },
  { id: "makena", name: "玛肯娜", tag: "默认皮肤", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAArklEQVR42m2NQQqCQBiFv8SaIf5BqXDRAdy07Qpdoku5c9mtgiBoYySIhukkuhBbRLPq7d774HuzeBVNQ9+zDkIAyneL9ueI0tihxxel+aV61cS7LQDPe4cojWeHHlGaRTCitOZ6fgCwCMavYRXNEbMEQIyTIcYALZ4YQ5KeKLKLg0V2IUlPiDHMjof9VNSWf4lCwbtluRvKqqasatdvWY7fdNZ9btahg7ZtaTrLBw+HPpBJ34c5AAAAAElFTkSuQmCC" },
  { id: "noor", name: "努尔", tag: "默认皮肤", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAsklEQVR42n2OoQrCYBhFz5xssIFsPwaDWIyKwWSyCAYfYMlu9BF8HFlaFO3iC8w1kyaV///KhAkyk+KKp1wOlwvXGrQapefYPJ4vem3F8aL5uOfYWKNOWC7HQ5TvovOikqvNAWs9n5TKd2mqkLs2/KLzgrryXcQIYoQgDAAQIwCoMKAmRojiPUl2/i6T7EwU7xEjWNvFrOQPNZ0XX9mlJ3bpqfrhetOAQvku0363Ul5vmjfJM0oxYw6JBgAAAABJRU5ErkJggg==" },
  { id: "sunny", name: "桑妮", tag: "默认皮肤", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAlUlEQVR42n2LwQnCQBQFJ8HLgjlEBGEtIiVYQIqwB2tI6vCSRtLFNpAFIbjgF/b4vJhAQJzLYx5M0TSNnHPknHHOUdc1MUaWr+SL955flAA5Z5ZNKa01wM7MqKqKlBJmtqnNDELXSpIAha5V6FoBkqTQtSpe96v4QxmneZV+GOmHcfU4zRTj7aLTYY8/HzdlnGYezzcfFhBLLs5I0aMAAAAASUVORK5CYII=" },
  { id: "zuri", name: "祖莉", tag: "默认皮肤", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAo0lEQVR42nXPQQqCQBjF8f/IxFCmIRRdoWXrTtCiTado1SG8QucQOoQQwlwgaCW0EQVRUxkKbJVU1Ld7/ODxPuFK0QE4zhg1kACY+4OqugEgAbarBe5I4dkKgLw2lI3heDoj9utl94Lvy2uD9Q8BPFthAfhBRKh1D6HW+EFEXhvEYbfpsiz92TCdzrDesU0K2qTo8yW+IuO07D8YzicfA8vG8AQ8qjn9zb/e7AAAAABJRU5ErkJggg==" },
  { id: "creeper", name: "苦力怕", tag: "怪物", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAABC0lEQVR42jXBPUgCYQCA4fcOS/oEkTA1JSHoh4YQLkwKHIOgljYH56ChiKaWlsgoGgLdQggr4SAQqq0ghCIuKJSr8So7sxwaRJAOj7Cp55Hyj4edFWOVKaGw4E0SdUW5EEdYjTblWwNpLDPSmVQmMJsvjPdGeNWqDM310apYLPs2kMOKh+L+NT85m2H3KC6nm8LaFU9ZAyEEcle3k05bQlNLPFv3NIJVzPM6b2aVbHMPR9w5Q/9SkMhujJ31baRfmRu9SOoyxadcwxEigFZ54CR3zMfZNwDJngSzm3ES9iJy2DOITwTQ1BL/3k/rWDWb9F0aOd86IBQX+Ke9ZPQtCmWVgXkfhv6FPyb4A9w0XPHKUSQTAAAAAElFTkSuQmCC" },
  { id: "zombie", name: "僵尸", tag: "怪物", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAA0UlEQVR42l3KMU7CUACA4Z/yaIMpLYFAYlgegzDJ6Gj0Aq7MjJyBY3AAzsANGDwBm9EENHGBSMprbd97zQMmHfjX7688Tu/PAM54XBfFPuIPo9hHdvsAbHcb1NHyqzWi2apz25H4tRphcIM2OYNoiC4tX58bvF4oSfcKAWiTA2CVJd0rZLePOGaK1WINwHj2jFYly/krAE+TEZWX2cO5F0oA1u9vAIzuhgB8Z1tEciiw9oP0xxEHp/+x0a6SZyXCGY/UOFxScACqzTouKciDAIALfmxUGjYX/BQAAAAASUVORK5CYII=" },
  { id: "skeleton", name: "骷髅", tag: "怪物", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAlUlEQVR42l2PMQqDQBRE3wYLWVhWq38DSfAa8VphSe9Jgidw6/UcprPSRZB0pggm0dcNDG8Y5b1fAeIYsbnlyAnAGkNxLohjREQQEawxACQiAkCWZTtDqjWp1h8DwDRNbOV/kteycHMOgLtzxHmmrutvVs2jWQFsbgkhAFBeyp+hf/a0vt1pu64DoLpWqO3mcX8YBgDeBlEubZFTPOMAAAAASUVORK5CYII=" },
  { id: "enderman", name: "末影人", tag: "怪物", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAATklEQVR42qWNwQnAMAwDz6EzyPuPFy3hfuKUQPvqgcA6EAYoSQUcaTdYSOLtDkll+5AA7YZtvrDNVVVbZCYAc87tRmYSEUTE83f1HvzjBggaHFwosucCAAAAAElFTkSuQmCC" },
  { id: "blaze", name: "烈焰人", tag: "怪物", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAm0lEQVR42m2OQQqCYBhE36eCi6ArSJto2wFct+42HaAzeIL2XSAQcR8I2UIQ/LuCmwR/poUoCM1mHjMwjElXMZT8VZwSMZQQp+tizt43AlrHamHm2ccMSdJxu5G+J6k+TCxpzJBVF9R4Yx8KgMYb552oPxNHjTe6HAoPSWgA3DGKh0hCiLocnNdywXlBbgsHr+dU9JXhvFbeV8YPUWtWEO2qRh8AAAAASUVORK5CYII=" },
  { id: "villager", name: "村民", tag: "NPC", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAi0lEQVR42mPc15HznwEL+PmLjeHPzw8MTMgCyICd7RcDC7sAQsGfnx8wTGFn+8XABNPJzcuF1RombMYji7EwMDAw1Cyaj82dDC1xiQws7Gy/GM7cfsfAOF2IYfPTQAYGBgYGX+n1DP8z3zHs78xlYJwQ5/xfWVaegYVdgIGd7Rdc99fP3xjuPn7IAACBZy4wIblrnQAAAABJRU5ErkJggg==" },
  { id: "pig", name: "猪", tag: "动物", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAgElEQVR42nWNTQrCMBhEX36gQhNw6yVdeQvd6Bn0anYjUsgXSBZpXGhKVTqrYZh5o563awUwWSidY+lNFqzJwppK57AxBAB6778o6TEAoDSqljoxXE4g6T11G3b7A0Zp1P18rL33NFKjAcQQsEgi/nzPZUnoZv70ySwygtuulEZe8ug6WiPGKusAAAAASUVORK5CYII=" },
  { id: "cow", name: "牛", tag: "动物", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAoUlEQVR42n2OIQ6DMBiFvza0t8ARNKoWg+AAHKAJR9gR5nBTWDgDF5itmplbLaJX2JL9M4NsybJPvffyiUfjSpnnWZZlkboqJIQgIQSpq0Ku4ygZb07HA8ZqnHMopairAgDVuFL4g4oxfgl912Ks5nF/YqxGAeK9B2CaJmKM9F0LgLGazHtPSgmATfwks9aqPM/3YRgGzpfb3vUW1nX9efIFMn40SVdGeR4AAAAASUVORK5CYII=" },
  { id: "sheep", name: "羊", tag: "动物", png: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAArklEQVR42oXLLQ9BURzA4d8x4b7Yrexm3Scw1SfQbb6BZJIkmaKaapKNkWUCkV03CFc5M7v7c7QjGJN4+qO01jZNU8JCHrkbkiQhDENynsshOpJdj/u4ns+JF3O/cZQr5UaHy2aOchzHGmNYjboAVOotlFJorVmP+6jloG1dz/9sgIdcKdWa7CY9VBzHdr8YUi2WAZhuZ5RqTQCCICD7Huco4puIICIoay2/ZPjjCVYhSxNJO/l4AAAAAElFTkSuQmCC" },
];

/** 按 id 找一张脸，找不到返回 undefined。 */
export function findAvatar(id: string): AvatarStyle | undefined {
  return AVATAR_LIB.find((item) => item.id === id);
}

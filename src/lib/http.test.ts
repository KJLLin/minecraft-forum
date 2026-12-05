import { describe, it, expect } from "vitest";
import { failureFrom, isRetriable, messageForStatus, parseJsonText } from "./http";

describe("响应体解析", () => {
  it("正常 JSON 照常解析", () => {
    expect(parseJsonText('{"ok":true}')).toEqual({ ok: true });
    expect(parseJsonText("[1,2]")).toEqual([1, 2]);
  });

  it("HTML 错误页与空内容不抛异常", () => {
    expect(parseJsonText("<!DOCTYPE html><html><body>502</body></html>")).toBeNull();
    expect(parseJsonText("   ")).toBeNull();
    expect(parseJsonText("{oops")).toBeNull();
  });
});

describe("错误文案", () => {
  it("优先使用服务端返回的 error 字段", () => {
    expect(failureFrom(403, '{"error":"没有权限这么做"}')).toEqual({ status: 403, message: "没有权限这么做" });
  });

  it("服务端没给文案时按状态码兜底", () => {
    expect(failureFrom(404, "<html>not found</html>").message).toBe(messageForStatus(404));
    expect(failureFrom(500, "").message).toBe("服务器打了个盹，稍后再试");
    expect(failureFrom(418, "").message.length).toBeGreaterThan(0);
  });
});

describe("是否值得重试", () => {
  it("网络中断与 5xx 可重试", () => {
    expect(isRetriable(0)).toBe(true);
    expect(isRetriable(408)).toBe(true);
    expect(isRetriable(429)).toBe(true);
    expect(isRetriable(500)).toBe(true);
    expect(isRetriable(503)).toBe(true);
  });

  it("明确的客户端错误不重试", () => {
    expect(isRetriable(400)).toBe(false);
    expect(isRetriable(401)).toBe(false);
    expect(isRetriable(403)).toBe(false);
    expect(isRetriable(404)).toBe(false);
  });
});

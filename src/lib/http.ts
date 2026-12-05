/**
 * Small, dependency-free helpers shared by the API client.
 * Kept pure so they can be unit-tested without a browser.
 */

const DEFAULT_MESSAGES: Record<number, string> = {
  400: "请求有点问题，检查一下再试一次",
  401: "登录状态已失效，请重新登录",
  403: "没有权限这么做",
  404: "内容找不到了",
  409: "操作冲突了，刷新后再试",
  413: "内容太长了，先精简一下",
  422: "内容格式不正确",
  429: "手速太快了，歇一会儿再来",
  500: "服务器打了个盹，稍后再试",
  502: "服务器打了个盹，稍后再试",
  503: "服务器打了个盹，稍后再试",
  504: "服务器响应超时了，稍后再试",
};

export function messageForStatus(status: number): string {
  return DEFAULT_MESSAGES[status] ?? (status >= 500 ? "服务器打了个盹，稍后再试" : "请求失败了，再试一次");
}

/** Parse a response body that should be JSON. Returns null instead of throwing. */
export function parseJsonText(text: string): unknown | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  // A 500 from the edge or a proxy often comes back as HTML; never let JSON.parse blow up.
  if (trimmed.startsWith("<")) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    return null;
  }
}

export interface ApiFailure {
  status: number;
  message: string;
}

/** Build a user-facing failure from a non-2xx response. */
export function failureFrom(status: number, text: string): ApiFailure {
  const body = parseJsonText(text) as { error?: unknown } | null;
  const message = typeof body?.error === "string" && body.error.trim() ? body.error.trim() : messageForStatus(status);
  return { status, message };
}

/** Transient failures are worth a retry button; 4xx client mistakes are not. */
export function isRetriable(status: number): boolean {
  return status === 0 || status === 408 || status === 429 || status >= 500;
}

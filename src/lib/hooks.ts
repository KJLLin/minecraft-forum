import { useCallback, useEffect, useState } from "react";
import { ApiError } from "../api";

export function useApi<T>(loader: () => Promise<T>, deps: unknown[] = [], options: { enabled?: boolean } = {}) {
  const enabled = options.enabled ?? true;
  const [data, setData] = useState<T | null>(null);
  const [failure, setFailure] = useState<ApiError | null>(null);
  const [loading, setLoading] = useState(true);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let alive = true;
    if (!enabled) {
      setLoading(false);
      setFailure(null);
      return () => {
        alive = false;
      };
    }
    setLoading(true);
    setFailure(null);
    loader()
      .then((res) => {
        if (alive) setData(res);
      })
      .catch((err: unknown) => {
        if (!alive) return;
        setFailure(err instanceof ApiError ? err : new ApiError(0, "加载失败了，再试一次", "network"));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce, enabled]);

  const retry = useCallback(() => setNonce((n) => n + 1), []);

  return {
    data,
    setData,
    loading,
    error: failure?.message ?? null,
    /** Transient failures get a retry button; permanent ones (404/403) do not. */
    retriable: failure?.retriable ?? false,
    retry,
  };
}

export function useDebounced<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export function usePageTitle(title?: string | null) {
  useEffect(() => {
    document.title = title ? `${title} · 方块论坛` : "方块论坛 · 一个玩家自己搭的 Minecraft 中文社区";
  }, [title]);
}

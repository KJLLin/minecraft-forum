import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

/**
 * 把贴图、图标和字体留在本地。只有 https 和 127.0.0.1 允许注册 Service Worker，
 * 其余情况安静跳过，不影响任何功能。
 */
const canCache = "serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "127.0.0.1");
if (canCache) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

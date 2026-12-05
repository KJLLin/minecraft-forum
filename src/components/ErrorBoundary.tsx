import { Component, type ErrorInfo, type ReactNode } from "react";

interface State {
  error: Error | null;
}

/** Catches render-time failures so a broken block never blanks the whole world. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("页面渲染失败", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="crash-screen" role="alert">
        <div className="crash-block">
          <span className="crash-glyph" aria-hidden="true">!</span>
          <h1>区块加载失败</h1>
          <p>这个页面在渲染时崩了。你的存档还在，刷新一下通常就能回来。</p>
          <div className="crash-actions">
            <button className="btn btn-primary" onClick={() => this.setState({ error: null })}>重试渲染</button>
            <button className="btn" onClick={() => location.reload()}>刷新页面</button>
            <a className="btn" href="/">回到出生点</a>
          </div>
          <pre className="crash-detail">{this.state.error.message}</pre>
        </div>
      </div>
    );
  }
}

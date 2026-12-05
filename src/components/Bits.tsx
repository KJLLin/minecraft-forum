import { useEffect, useRef } from "react";
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import { Link } from "react-router-dom";
import { PixelIcon } from "./PixelIcon";
import type { IconName } from "./PixelIcon";

type Variant = "primary" | "stone" | "ghost" | "danger";

export function btnClass(variant: Variant = "stone", size: "sm" | "md" | "lg" = "md") {
  return `btn btn-${variant} btn-${size}`;
}

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export function Btn({ variant = "stone", size = "md", loading, children, className, ...rest }: BtnProps) {
  return (
    <button className={`${btnClass(variant, size)} ${className ?? ""}`} {...rest} disabled={rest.disabled || loading}>
      {loading ? <span className="btn-spinner" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

export function BtnLink({
  to, variant = "stone", size = "md", children, className,
}: { to: string; variant?: Variant; size?: "sm" | "md" | "lg"; children: ReactNode; className?: string }) {
  return (
    <Link to={to} className={`${btnClass(variant, size)} ${className ?? ""}`}>
      {children}
    </Link>
  );
}

export function Panel({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return <section className={`panel ${className ?? ""}`} style={style}>{children}</section>;
}

export function Tag({ children, color, style }: { children: ReactNode; color?: string; style?: CSSProperties }) {
  return (
    <span className="tag" style={{ ...(color ? { color, borderColor: color } : {}), ...style }}>
      {children}
    </span>
  );
}

export function LevelBar({ level, percent, compact }: { level: number; percent: number; compact?: boolean }) {
  return (
    <div className={`xpbar ${compact ? "xpbar-compact" : ""}`}>
      <div className="xpbar-track" role="progressbar" aria-label={`等级 ${level}`} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div className="xpbar-fill" style={{ transform: `scaleX(${Math.min(1, Math.max(0, percent / 100))})` }} />
        <div className="xpbar-segments" aria-hidden="true" />
      </div>
    </div>
  );
}

export function Pagination({ page, pageCount, onChange }: { page: number; pageCount: number; onChange: (p: number) => void }) {
  if (pageCount <= 1) return null;
  const pages: (number | "…")[] = [];
  const push = (n: number | "…") => pages.push(n);
  const window = 2;
  for (let i = 1; i <= pageCount; i++) {
    if (i === 1 || i === pageCount || (i >= page - window && i <= page + window)) push(i);
    else if (pages[pages.length - 1] !== "…") push("…");
  }
  return (
    <nav className="pager" aria-label="翻页">
      <button className="pager-btn" onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="上一页">←</button>
      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`e${i}`} className="pager-gap">…</span>
        ) : (
          <button
            key={p}
            className={`pager-btn ${p === page ? "is-on" : ""}`}
            onClick={() => onChange(p)}
            aria-current={p === page ? "page" : undefined}
          >
            {p}
          </button>
        ),
      )}
      <button className="pager-btn" onClick={() => onChange(page + 1)} disabled={page >= pageCount} aria-label="下一页">→</button>
    </nav>
  );
}

export function Empty({ icon = "grass", title, detail, action }: { icon?: IconName; title: string; detail?: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <PixelIcon name={icon} size={40} />
      <p className="empty-title">{title}</p>
      {detail && <p className="empty-detail">{detail}</p>}
      {action && <div className="empty-action">{action}</div>}
    </div>
  );
}

export function Skeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="skeleton" aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton-row" style={{ animationDelay: `${i * 60}ms` }} />
      ))}
    </div>
  );
}

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  width?: number;
}

export function Modal({ open, title, onClose, children, footer, width = 520 }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && ref.current) {
        const nodes = ref.current.querySelectorAll<HTMLElement>("button, [href], input, textarea, select");
        if (nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const prev = document.activeElement as HTMLElement | null;
    window.setTimeout(() => ref.current?.querySelector<HTMLElement>("textarea, input, button")?.focus(), 20);
    return () => {
      document.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="modal-layer" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal panel" role="dialog" aria-modal="true" aria-label={title} ref={ref} style={{ maxWidth: width }}>
        <div className="modal-head">
          <p className="modal-title">{title}</p>
          <button className="icon-btn" onClick={onClose} aria-label="关闭">
            <PixelIcon name="close" size={16} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

export function Confirm({
  open, title, detail, confirmText = "确认", danger, onCancel, onConfirm, busy,
}: {
  open: boolean; title: string; detail?: string; confirmText?: string; danger?: boolean;
  onCancel: () => void; onConfirm: () => void; busy?: boolean;
}) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onCancel}
      footer={
        <>
          <Btn onClick={onCancel} variant="stone" size="sm">取消</Btn>
          <Btn onClick={onConfirm} variant={danger ? "danger" : "primary"} size="sm" loading={busy}>
            {confirmText}
          </Btn>
        </>
      }
    >
      <p className="modal-text">{detail}</p>
    </Modal>
  );
}

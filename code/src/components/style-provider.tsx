"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { person } from "@/lib/site";

export type SiteStyle = "ink" | "magazine" | "retro";

export interface StyleMeta {
  id: SiteStyle;
  label: string;
  short: string;
  en: string;
  desc: string;
  swatch: [string, string, string];
}

export const SITE_STYLES: StyleMeta[] = [
  {
    id: "ink",
    label: "水墨国风",
    short: "水墨",
    en: "INK WASH",
    desc: "宣纸留白 · 朱印长卷 · 折屏游艺馆",
    swatch: ["#F4EFE4", "#1C1B18", "#B83B2A"],
  },
  {
    id: "magazine",
    label: "日式杂志",
    short: "日杂",
    en: "JP EDITORIAL",
    desc: "封面特辑 · 跨页网格 · 独立画报志",
    swatch: ["#FBFAF6", "#111111", "#E03C28"],
  },
  {
    id: "retro",
    label: "复古桌面 OS",
    short: "复古OS",
    en: "PENPEN OS",
    desc: "全屏桌面 · 可拖窗口 · 经典像素系统",
    swatch: ["#2B6E73", "#D9D8D0", "#1F3C88"],
  },
];

export const STYLE_ORDER: SiteStyle[] = ["ink", "magazine", "retro"];
const STORAGE_STYLE = "penpen-style";

export function isValidStyle(v: string | null | undefined): v is SiteStyle {
  return v === "ink" || v === "magazine" || v === "retro";
}

interface StyleContextValue {
  style: SiteStyle;
  meta: StyleMeta;
  nextMeta: StyleMeta;
  setStyle: (next: SiteStyle) => void;
  cycleStyle: () => void;
}

const StyleContext = createContext<StyleContextValue | null>(null);

export function useSiteStyle() {
  const ctx = useContext(StyleContext);
  if (!ctx) {
    throw new Error("useSiteStyle must be used inside StyleProvider");
  }
  return ctx;
}

function applyStyleToDom(next: SiteStyle) {
  document.documentElement.dataset.style = next;
  try {
    window.localStorage.setItem(STORAGE_STYLE, next);
  } catch {
    // Storage unavailable
  }
}

export function StyleProvider({ children }: { children: ReactNode }) {
  const [style, setStyleState] = useState<SiteStyle>("ink");

  // Sync with SSR boot script / URL query param on hydration
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get("style");
    const fromDom = document.documentElement.dataset.style;
    let fromStorage: string | null = null;
    try {
      fromStorage = window.localStorage.getItem(STORAGE_STYLE);
    } catch {
      // Ignore
    }

    const resolved: SiteStyle = isValidStyle(fromQuery)
      ? fromQuery
      : isValidStyle(fromDom)
        ? fromDom
        : isValidStyle(fromStorage)
          ? fromStorage
          : "ink";

    applyStyleToDom(resolved);
    setStyleState(resolved);
  }, []);

  const commitStyle = useCallback((next: SiteStyle) => {
    applyStyleToDom(next);
    setStyleState(next);
  }, []);

  const cycleStyle = useCallback(() => {
    const idx = STYLE_ORDER.indexOf(style);
    const next = STYLE_ORDER[(idx + 1) % STYLE_ORDER.length];
    commitStyle(next);
  }, [style, commitStyle]);

  // Global keyboard shortcut: press Alt+S to switch style anytime
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.altKey && (ev.key === "s" || ev.key === "S")) {
        ev.preventDefault();
        cycleStyle();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cycleStyle]);

  const meta =
    SITE_STYLES.find((item) => item.id === style) ?? SITE_STYLES[0];
  const nextMeta =
    SITE_STYLES[(STYLE_ORDER.indexOf(style) + 1) % SITE_STYLES.length];

  const value = useMemo<StyleContextValue>(
    () => ({
      style,
      meta,
      nextMeta,
      setStyle: commitStyle,
      cycleStyle,
    }),
    [style, meta, nextMeta, commitStyle, cycleStyle],
  );

  return (
    <StyleContext.Provider value={value}>{children}</StyleContext.Provider>
  );
}

/**
 * One-click Style Switcher:
 * Clicking the primary button immediately morphs into the next style & layout,
 * while the companion swatches let visitors jump straight to any of the 3 styles.
 */
export function StyleSwitcher({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) {
  const { style, meta, nextMeta, setStyle, cycleStyle } = useSiteStyle();

  return (
    <div
      className={`style-switcher ${compact ? "is-compact" : ""} ${className}`.trim()}
      role="group"
      aria-label="切换网站风格与布局"
    >
      <button
        type="button"
        className="style-cycle-btn"
        onClick={cycleStyle}
        title={`一键切换风格：当前「${meta.label}」，点击切换至「${nextMeta.label}」（快捷键 Alt+S）`}
      >
        <span className="style-cycle-icon" aria-hidden="true">
          ✦
        </span>
        <span className="style-cycle-text">
          {compact ? `换风格·${nextMeta.short}` : `切换风格 → ${nextMeta.short}`}
        </span>
      </button>

      <div className="style-pills" role="radiogroup" aria-label="直选风格">
        {SITE_STYLES.map((item) => {
          const active = item.id === style;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={active}
              className={`style-pill ${active ? "is-active" : ""}`}
              onClick={() => setStyle(item.id)}
              title={`${item.label} — ${item.desc}`}
            >
              <span
                className="style-swatch"
                style={{
                  background: `linear-gradient(135deg, ${item.swatch[0]} 45%, ${item.swatch[2]} 45%, ${item.swatch[2]} 75%, ${item.swatch[1]} 75%)`,
                }}
                aria-hidden="true"
              />
              <span>{item.short}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function CopyEmailButton({
  className = "",
  label,
}: {
  className?: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${person.email}`;
    }
  }

  return (
    <button
      type="button"
      className={`copy-email-btn ${copied ? "is-copied" : ""} ${className}`.trim()}
      onClick={onCopy}
      aria-live="polite"
    >
      {copied ? "✓ 已复制邮箱" : label ?? `复制 ${person.email}`}
    </button>
  );
}

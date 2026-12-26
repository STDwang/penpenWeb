"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { person } from "@/lib/site";
import { games } from "@/content/games";
import { labProjects } from "@/content/projects";
import { StyleSwitcher, useSiteStyle } from "./style-provider";
import { PetTriggerButton } from "./pet-cursor";

const NAV_ITEMS = [
  { href: "/", label: "首页", inkLabel: "卷首", magNum: "00", exact: true },
  { href: "/games", label: "游戏橱窗", inkLabel: "游艺", magNum: "01" },
  { href: "/lab", label: "开源项目", inkLabel: "造物", magNum: "02" },
  { href: "/about", label: "关于", inkLabel: "传书", magNum: "03" },
];

function RetroClock() {
  const [time, setTime] = useState("10:24");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      setTime(`${hh}:${mm}`);
    };
    update();
    const id = window.setInterval(update, 15000);
    return () => window.clearInterval(id);
  }, []);

  return <span className="retro-clock">{time}</span>;
}

export function SiteChrome({ children }: { children: ReactNode }) {
  const { style } = useSiteStyle();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname, style]);

  const isHome = pathname === "/" || pathname === "";
  const isRetroHome = style === "retro" && isHome;

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === "/" || pathname === "";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  if (style === "retro") {
    const windowTitle =
      pathname.startsWith("/games")
        ? `游戏橱窗 — 共 ${games.length} 款可玩作品`
        : pathname.startsWith("/lab")
          ? "开源实验 — Explorer"
          : pathname.startsWith("/about")
            ? "关于 PenPen.txt — 记事本"
            : "PenPen OS — 404";

    return (
      <div className={`site-shell is-retro ${isRetroHome ? "is-retro-home" : "is-retro-sub"}`}>
        <header className="retro-menubar">
          <div className="retro-menubar-left">
            <Link href="/" className="retro-brand" aria-label="PenPen OS 首页">
              <span className="retro-brand-mark" aria-hidden="true">
                P
              </span>
              <strong>PenPen OS</strong>
            </Link>
            <nav className="retro-menubar-nav" aria-label="主导航">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={isActive(item.href, item.exact) ? "is-active" : ""}
                >
                  {item.label}
                </Link>
              ))}
              <a href={person.github} target="_blank" rel="noreferrer">
                GitHub ↗
              </a>
              <a href={person.blog} target="_blank" rel="noreferrer">
                CSDN ↗
              </a>
            </nav>
          </div>
          <div className="retro-menubar-right">
            <StyleSwitcher compact />
            <PetTriggerButton compact />
            <RetroClock />
          </div>
        </header>

        {isRetroHome ? (
          children
        ) : (
          <div className="retro-sub-desktop">
            <div className="retro-sub-window">
              <div className="retro-win-bar is-focused">
                <div className="retro-win-title">
                  <span className="retro-win-dot" aria-hidden="true" />
                  <span>{windowTitle}</span>
                </div>
                <div className="retro-win-btns">
                  <Link href="/" className="retro-win-btn" aria-label="返回桌面" title="返回桌面">
                    ×
                  </Link>
                </div>
              </div>
              <div className="retro-sub-body">{children}</div>
            </div>

            <footer className="retro-taskbar">
              <Link href="/" className="retro-start-btn">
                <span aria-hidden="true">❖</span> 返回桌面
              </Link>
              <div className="retro-taskbar-links">
                <Link href="/games">游戏橱窗 ({games.length})</Link>
                <Link href="/lab">开源项目 ({labProjects.length})</Link>
                <Link href="/about">关于与联系</Link>
              </div>
              <div className="retro-taskbar-tray">
                <a href={`mailto:${person.email}`}>{person.email}</a>
              </div>
            </footer>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`site-shell is-${style}`}>
      <header className="site-header">
        <div className="site-header-inner">
          <Link href="/" className="site-brand" aria-label="PenPen 首页">
            {style === "ink" ? (
              <>
                <span className="ink-seal-sm" aria-hidden="true">
                  {person.cnMark}
                </span>
                <span className="site-brand-text">
                  <strong>{person.name}</strong>
                  <em>墨韵 · 游艺录</em>
                </span>
              </>
            ) : (
              <>
                <span className="mag-issue-tag">NO.07</span>
                <span className="site-brand-text">
                  <strong>{person.name.toUpperCase()}</strong>
                  <em>GAMES &amp; OPEN SOURCE</em>
                </span>
              </>
            )}
          </Link>

          <nav
            className={`site-nav ${menuOpen ? "is-open" : ""}`}
            aria-label="主导航"
          >
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={isActive(item.href, item.exact) ? "is-active" : ""}
                aria-current={
                  isActive(item.href, item.exact) ? "page" : undefined
                }
                onClick={() => setMenuOpen(false)}
              >
                {style === "magazine" ? (
                  <span className="nav-num">{item.magNum}</span>
                ) : null}
                <span>{style === "ink" ? item.inkLabel : item.label}</span>
              </Link>
            ))}
            <a
              href={person.github}
              target="_blank"
              rel="noreferrer"
              onClick={() => setMenuOpen(false)}
            >
              GitHub ↗
            </a>
            <a
              href={person.blog}
              target="_blank"
              rel="noreferrer"
              onClick={() => setMenuOpen(false)}
            >
              CSDN ↗
            </a>
          </nav>

          <div className="site-controls">
            <StyleSwitcher />
            <PetTriggerButton />
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label={menuOpen ? "关闭导航" : "打开导航"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? "×" : "≡"}
            </button>
          </div>
        </div>
      </header>

      <div className="site-body">{children}</div>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <div className="site-footer-brand">
            {style === "ink" ? (
              <span className="ink-seal-xs" aria-hidden="true">
                印
              </span>
            ) : (
              <span className="mag-footer-tag">COLOPHON</span>
            )}
            <span>
              © {new Date().getFullYear()} {person.name} · {person.tagline}
            </span>
          </div>
          <div className="site-footer-links">
            <a href={`mailto:${person.email}`}>{person.email}</a>
            <a href={person.github} target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
            <a href={person.blog} target="_blank" rel="noreferrer">
              CSDN ↗
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

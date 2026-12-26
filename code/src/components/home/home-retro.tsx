"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { games, catalog, coverUrl, playUrl } from "@/content/games";
import { labProjects, projectPath } from "@/content/projects";
import { person } from "@/lib/site";
import { asset } from "@/lib/asset";
import { CopyEmailButton, useSiteStyle } from "@/components/style-provider";
import { usePetCursor } from "@/components/pet-cursor";

type WinId = "games" | "lab" | "about" | "mail";

interface WinState {
  id: WinId;
  title: string;
  short: string;
  open: boolean;
  minimized: boolean;
  x: number;
  y: number;
  w: number;
  z: number;
}

const INITIAL_WINDOWS: Record<WinId, WinState> = {
  games: {
    id: "games",
    title: "游戏机厅.app — PenPen Arcade",
    short: "游戏机厅",
    open: true,
    minimized: false,
    x: 118,
    y: 18,
    w: 750,
    z: 3,
  },
  about: {
    id: "about",
    title: "README — 关于PenPen.txt",
    short: "关于.txt",
    open: true,
    minimized: false,
    x: 892,
    y: 18,
    w: 396,
    z: 4,
  },
  lab: {
    id: "lab",
    title: "开源实验 — Finder (4 项)",
    short: "开源实验",
    open: false,
    minimized: false,
    x: 196,
    y: 62,
    w: 690,
    z: 2,
  },
  mail: {
    id: "mail",
    title: "PenPen Mail — 联系与外链",
    short: "联系.mail",
    open: false,
    minimized: false,
    x: 320,
    y: 96,
    w: 480,
    z: 1,
  },
};

function PixelIcon({ kind }: { kind: "games" | "lab" | "about" | "mail" | "pet" | "style" }) {
  switch (kind) {
    case "games":
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <rect x="3" y="8" width="26" height="16" rx="3" fill="#E8E4D8" stroke="#111" strokeWidth="2" />
          <rect x="8" y="14" width="6" height="2" fill="#111" />
          <rect x="10" y="12" width="2" height="6" fill="#111" />
          <circle cx="21" cy="14" r="1.8" fill="#D63A1E" />
          <circle cx="24" cy="17" r="1.8" fill="#1F3C88" />
        </svg>
      );
    case "lab":
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M4 9h9l3 3h12v14H4z" fill="#F2D06B" stroke="#111" strokeWidth="2" />
          <path d="M4 13h24" stroke="#111" strokeWidth="1.5" />
        </svg>
      );
    case "about":
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M7 4h12l6 6v18H7z" fill="#FAF8F0" stroke="#111" strokeWidth="2" />
          <path d="M19 4v6h6" fill="#D9D8D0" stroke="#111" strokeWidth="1.5" />
          <path d="M10 15h12M10 19h12M10 23h8" stroke="#1F3C88" strokeWidth="2" />
        </svg>
      );
    case "mail":
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <rect x="4" y="8" width="24" height="16" fill="#FAF8F0" stroke="#111" strokeWidth="2" />
          <path d="M4 9l12 9 12-9" fill="none" stroke="#D63A1E" strokeWidth="2" />
        </svg>
      );
    case "pet":
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="19" r="6" fill="#111" />
          <circle cx="9" cy="12" r="2.6" fill="#111" />
          <circle cx="14" cy="9" r="2.6" fill="#111" />
          <circle cx="19" cy="9" r="2.6" fill="#111" />
          <circle cx="23.5" cy="12.5" r="2.6" fill="#111" />
          <circle cx="16" cy="19" r="2.5" fill="#E9B53A" />
        </svg>
      );
    case "style":
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <rect x="4" y="5" width="24" height="22" fill="#FAF8F0" stroke="#111" strokeWidth="2" />
          <rect x="6" y="7" width="10" height="9" fill="#B83B2A" />
          <rect x="16" y="7" width="10" height="9" fill="#1F3C88" />
          <rect x="6" y="16" width="20" height="9" fill="#F2D06B" />
        </svg>
      );
  }
}

export function HomeRetro() {
  const [windows, setWindows] = useState<Record<WinId, WinState>>(INITIAL_WINDOWS);
  const [focused, setFocused] = useState<WinId>("games");
  const [mobileTab, setMobileTab] = useState<WinId>("games");
  const [selectedGameIdx, setSelectedGameIdx] = useState(0);
  const [selectedLabIdx, setSelectedLabIdx] = useState(0);
  const zCounter = useRef(10);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    id: WinId;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const { cycleStyle, nextMeta } = useSiteStyle();
  const { petName, togglePicker, pets } = usePetCursor();

  // Fit initial windows cleanly inside desktop viewports without overlap
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const sw = stage.clientWidth;
    if (sw >= 1280) {
      const gamesW = Math.min(760, Math.round((sw - 160) * 0.63));
      const aboutW = Math.min(410, sw - 118 - gamesW - 36);
      setWindows((prev) => ({
        ...prev,
        games: { ...prev.games, x: 118, y: 18, w: gamesW },
        about: { ...prev.about, x: 118 + gamesW + 18, y: 18, w: Math.max(320, aboutW) },
      }));
    } else if (sw >= 860) {
      const gamesW = Math.min(640, sw - 140);
      setWindows((prev) => ({
        ...prev,
        games: { ...prev.games, x: 112, y: 18, w: gamesW },
        about: { ...prev.about, open: false },
      }));
    }
  }, []);

  const focusWin = useCallback((id: WinId) => {
    zCounter.current += 1;
    const nextZ = zCounter.current;
    setFocused(id);
    setMobileTab(id);
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], open: true, minimized: false, z: nextZ },
    }));
  }, []);

  const minimizeWin = useCallback((id: WinId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], minimized: true },
    }));
  }, []);

  const closeWin = useCallback((id: WinId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], open: false, minimized: false },
    }));
  }, []);

  const startDrag = useCallback(
    (id: WinId, ev: React.PointerEvent<HTMLDivElement>) => {
      if (window.innerWidth < 860) return;
      if ((ev.target as HTMLElement).closest("button, a")) return;
      ev.preventDefault();
      focusWin(id);
      const win = windows[id];
      dragRef.current = {
        id,
        startX: ev.clientX,
        startY: ev.clientY,
        origX: win.x,
        origY: win.y,
      };
      ev.currentTarget.setPointerCapture(ev.pointerId);
    },
    [focusWin, windows],
  );

  const onDragMove = useCallback((ev: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const stage = stageRef.current;
    if (!drag || !stage) return;
    const dx = ev.clientX - drag.startX;
    const dy = ev.clientY - drag.startY;
    const maxX = Math.max(20, stage.clientWidth - 220);
    const maxY = Math.max(20, stage.clientHeight - 90);
    const nx = Math.max(8, Math.min(maxX, drag.origX + dx));
    const ny = Math.max(8, Math.min(maxY, drag.origY + dy));
    setWindows((prev) => ({
      ...prev,
      [drag.id]: { ...prev[drag.id], x: nx, y: ny },
    }));
  }, []);

  const endDrag = useCallback(() => {
    dragRef.current = null;
  }, []);

  const activeGame = games[selectedGameIdx] ?? games[0];
  const activeBackup = playUrl(activeGame, "backup");
  const activeLab = labProjects[selectedLabIdx] ?? labProjects[0];

  const renderWindow = (id: WinId, body: React.ReactNode) => {
    const win = windows[id];
    const isDesktopVisible = win.open && !win.minimized;
    const isMobileVisible = mobileTab === id;
    const isFocused = focused === id;

    return (
      <section
        key={id}
        className={`os-window ${isFocused ? "is-focused" : ""} ${
          isDesktopVisible ? "is-open-desktop" : "is-hidden-desktop"
        } ${isMobileVisible ? "is-open-mobile" : "is-hidden-mobile"}`}
        style={{
          left: win.x,
          top: win.y,
          width: win.w,
          zIndex: win.z,
        }}
        onPointerDown={() => {
          if (focused !== id) focusWin(id);
        }}
        aria-label={win.title}
      >
        <div
          className={`retro-win-bar os-win-head ${isFocused ? "is-focused" : ""}`}
          onPointerDown={(ev) => startDrag(id, ev)}
          onPointerMove={onDragMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <div className="retro-win-title">
            <span className="retro-win-dot" aria-hidden="true" />
            <span>{win.title}</span>
          </div>
          <div className="retro-win-btns">
            <button
              type="button"
              className="retro-win-btn"
              onClick={(ev) => {
                ev.stopPropagation();
                minimizeWin(id);
              }}
              aria-label={`最小化 ${win.short}`}
              title="最小化"
            >
              –
            </button>
            <button
              type="button"
              className="retro-win-btn"
              onClick={(ev) => {
                ev.stopPropagation();
                closeWin(id);
              }}
              aria-label={`关闭 ${win.short}`}
              title="关闭"
            >
              ×
            </button>
          </div>
        </div>
        <div className="os-window-body">{body}</div>
      </section>
    );
  };

  return (
    <main id="main" className="os-workspace">
      <h1 className="sr-only">
        {person.name} — 复古桌面 OS：游戏橱窗、开源实验与极简关于
      </h1>

      <div className="os-stage" ref={stageRef}>
        {/* 桌面图标列 */}
        <nav className="os-icons" aria-label="桌面图标">
          <button
            type="button"
            className={`os-icon ${focused === "games" && windows.games.open ? "is-selected" : ""}`}
            onClick={() => focusWin("games")}
          >
            <PixelIcon kind="games" />
            <span>游戏机厅.app</span>
          </button>

          <button
            type="button"
            className={`os-icon ${focused === "lab" && windows.lab.open ? "is-selected" : ""}`}
            onClick={() => focusWin("lab")}
          >
            <PixelIcon kind="lab" />
            <span>开源实验</span>
          </button>

          <button
            type="button"
            className={`os-icon ${focused === "about" && windows.about.open ? "is-selected" : ""}`}
            onClick={() => focusWin("about")}
          >
            <PixelIcon kind="about" />
            <span>关于PenPen.txt</span>
          </button>

          <button
            type="button"
            className={`os-icon ${focused === "mail" && windows.mail.open ? "is-selected" : ""}`}
            onClick={() => focusWin("mail")}
          >
            <PixelIcon kind="mail" />
            <span>联系.mail</span>
          </button>

          <button
            type="button"
            className="os-icon"
            onClick={togglePicker}
            data-pet-trigger
          >
            <PixelIcon kind="pet" />
            <span>换宠({petName})</span>
          </button>

          <button
            type="button"
            className="os-icon"
            onClick={cycleStyle}
          >
            <PixelIcon kind="style" />
            <span>换风格.exe</span>
          </button>
        </nav>

        {/* 窗口 1：游戏机厅.app */}
        {renderWindow(
          "games",
          <div className="os-arcade">
            <div className="os-arcade-list" role="tablist" aria-label="选择游戏">
              <div className="os-pane-label">GAMES ({games.length})</div>
              {games.map((g, i) => (
                <button
                  key={g.slug}
                  type="button"
                  role="tab"
                  aria-selected={i === selectedGameIdx}
                  className={`os-arcade-row ${i === selectedGameIdx ? "is-active" : ""}`}
                  onClick={() => setSelectedGameIdx(i)}
                >
                  <span className="os-row-num">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="os-row-name">{g.title}</span>
                </button>
              ))}
              <Link href="/games" className="os-pane-more">
                打开完整图鉴 ↗
              </Link>
            </div>

            <div className="os-arcade-detail" role="tabpanel">
              <a
                href={playUrl(activeGame)}
                target="_blank"
                rel="noreferrer"
                className="os-crt-frame"
                aria-label={`启动试玩 ${activeGame.title}`}
              >
                <img
                  src={coverUrl(activeGame)}
                  alt={activeGame.coverAlt}
                  width={1280}
                  height={720}
                />
                <span className="os-crt-badge">{activeGame.route}</span>
                <span className="os-crt-play">▶ RUN</span>
              </a>

              <div className="os-arcade-info">
                <div className="os-arcade-title">
                  <h2>{activeGame.title}</h2>
                  <span>
                    {activeGame.en} · {activeGame.size}
                  </span>
                </div>
                <p>{activeGame.desc}</p>
                <div className="os-chips">
                  {activeGame.tech.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
                <div className="os-keys">
                  {activeGame.keys.map((k) => (
                    <kbd key={k}>{k}</kbd>
                  ))}
                </div>
                <div className="os-btn-row">
                  <a
                    className="os-btn is-primary"
                    href={playUrl(activeGame)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    ▶ 启动试玩
                  </a>
                  {activeBackup ? (
                    <a
                      className="os-btn"
                      href={activeBackup}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {catalog.backupLabel} ↗
                    </a>
                  ) : null}
                  {!activeGame.private && activeGame.source ? (
                    <a
                      className="os-btn"
                      href={activeGame.source}
                      target="_blank"
                      rel="noreferrer"
                    >
                      查看源码 ↗
                    </a>
                  ) : (
                    <span className="os-status-tag">构建试玩</span>
                  )}
                </div>
              </div>
            </div>
          </div>,
        )}

        {/* 窗口 2：README — 关于PenPen.txt */}
        {renderWindow(
          "about",
          <div className="os-notepad">
            <div className="os-notepad-meta">
              <span>UTF-8</span>
              <span>只读 · PenPen OS 2026</span>
            </div>
            <div className="os-notepad-text">
              <p>欢迎进入 <strong>{person.name}</strong> 的复古桌面！</p>
              <p>
                这里是装满游艺与代码实验的个人数字小站：包含{" "}
                <strong>{games.length} 款浏览器直玩游戏</strong>与{" "}
                <strong>{labProjects.length} 个开源工具项目</strong>。
              </p>
              <ul>
                <li>窗口标题栏均可自由拖动、最小化或关闭；</li>
                <li>
                  你的鼠标已经自动变成 <strong>Pet-Cursor</strong>（当前：{petName}），支持追逐、拍爪、晃动逗宠与滚轮翻滚；
                </li>
                <li>点击顶栏或桌面图标可一键切换「水墨国风 / 日式杂志 / 复古桌面 OS」。</li>
              </ul>
            </div>
            <div className="os-btn-row">
              <button
                type="button"
                className="os-btn is-primary"
                onClick={() => focusWin("lab")}
              >
                打开开源实验
              </button>
              <button
                type="button"
                className="os-btn"
                onClick={() => focusWin("mail")}
              >
                联系与外链
              </button>
              <button
                type="button"
                className="os-btn"
                onClick={cycleStyle}
              >
                换风格 → {nextMeta.short}
              </button>
            </div>
          </div>,
        )}

        {/* 窗口 3：开源实验 Finder */}
        {renderWindow(
          "lab",
          <div className="os-finder">
            <div className="os-finder-bar">
              <span>路径：/PenPen/OpenSource</span>
              <span>{labProjects.length} 个公开项目</span>
            </div>
            <div className="os-finder-split">
              <div className="os-finder-list" role="tablist" aria-label="选择开源项目">
                {labProjects.map((p, idx) => (
                  <button
                    key={p.slug}
                    type="button"
                    role="tab"
                    aria-selected={idx === selectedLabIdx}
                    className={`os-finder-item ${idx === selectedLabIdx ? "is-active" : ""}`}
                    onClick={() => setSelectedLabIdx(idx)}
                  >
                    <strong>{p.title}</strong>
                    <span>{p.eyebrow}</span>
                  </button>
                ))}
              </div>
              <div className="os-finder-preview" role="tabpanel">
                {activeLab.image ? (
                  <img
                    src={asset(activeLab.image)}
                    alt={activeLab.imageAlt || activeLab.title}
                    width={800}
                    height={450}
                  />
                ) : (
                  <div className="os-finder-codebox">
                    <span>github.com/{person.githubHandle}</span>
                    <strong>{activeLab.title}</strong>
                    <em>{activeLab.outcome}</em>
                  </div>
                )}
                <h3>{activeLab.title}</h3>
                <p>{activeLab.summary}</p>
                <div className="os-chips">
                  {activeLab.stack.map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </div>
                <div className="os-btn-row">
                  <Link href={projectPath(activeLab)} className="os-btn is-primary">
                    查看完整说明 →
                  </Link>
                  {activeLab.source ? (
                    <a
                      href={activeLab.source}
                      target="_blank"
                      rel="noreferrer"
                      className="os-btn"
                    >
                      ★ GitHub ↗
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          </div>,
        )}

        {/* 窗口 4：联系与外链.mail */}
        {renderWindow(
          "mail",
          <div className="os-mail">
            <div className="os-mail-headers">
              <div>
                <span>TO</span>
                <strong>{person.email}</strong>
              </div>
              <div>
                <span>SUBJECT</span>
                <span>游戏交流 · 开源协作 · 创意项目</span>
              </div>
            </div>
            <div className="os-mail-body">
              <p>
                不留繁杂的私人联系方式，有事直接写信给我，或通过下面两个公开入口逛逛：
              </p>
              <div className="os-btn-row">
                <a className="os-btn is-primary" href={`mailto:${person.email}`}>
                  ✉ 启动邮件客户端
                </a>
                <CopyEmailButton className="os-btn" label="复制 Gmail" />
              </div>
              <div className="os-mail-links">
                <a href={person.github} target="_blank" rel="noreferrer">
                  <strong>GitHub</strong>
                  <span>github.com/{person.githubHandle} ↗</span>
                </a>
                <a href={person.blog} target="_blank" rel="noreferrer">
                  <strong>CSDN 博客</strong>
                  <span>技术笔记与随笔 ↗</span>
                </a>
                <Link href="/about">
                  <strong>关于页</strong>
                  <span>打开完整关于页面 →</span>
                </Link>
              </div>
            </div>
          </div>,
        )}

        {/* 桌面水印 */}
        <div className="os-watermark" aria-hidden="true">
          <strong>PenPen OS</strong>
          <span>DRAG WINDOWS · CLICK ICONS · {pets.length} PETS READY</span>
        </div>
      </div>

      {/* 底部经典任务栏 / Dock */}
      <footer className="retro-taskbar">
        <button
          type="button"
          className="retro-start-btn"
          onClick={cycleStyle}
          title={`一键切换至 ${nextMeta.label}`}
        >
          <span aria-hidden="true">❖</span> 换风格:{nextMeta.short}
        </button>

        <div className="retro-taskbar-windows" role="group" aria-label="窗口任务栏">
          {(["games", "lab", "about", "mail"] as WinId[]).map((id) => {
            const win = windows[id];
            const isActive =
              (focused === id && win.open && !win.minimized) ||
              mobileTab === id;
            return (
              <button
                key={id}
                type="button"
                className={`retro-task-btn ${isActive ? "is-active" : ""} ${win.minimized ? "is-min" : ""}`}
                onClick={() => focusWin(id)}
              >
                {win.short}
              </button>
            );
          })}
        </div>

        <div className="retro-taskbar-tray">
          <button
            type="button"
            className="retro-tray-btn"
            onClick={togglePicker}
            data-pet-trigger
          >
            🐾 {petName}
          </button>
          <a href={`mailto:${person.email}`} className="retro-tray-mail">
            {person.email}
          </a>
        </div>
      </footer>
    </main>
  );
}

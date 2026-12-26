"use client";

import { useState } from "react";
import Link from "next/link";
import { games, catalog, coverUrl, playUrl, showcaseUrl } from "@/content/games";
import { labProjects, projectPath } from "@/content/projects";
import { person } from "@/lib/site";
import { asset } from "@/lib/asset";
import { CopyEmailButton, useSiteStyle } from "@/components/style-provider";
import { usePetCursor } from "@/components/pet-cursor";

export function HomeMagazine() {
  const [coverIdx, setCoverIdx] = useState(0);
  const { cycleStyle, nextMeta } = useSiteStyle();
  const { petName, togglePicker, pets } = usePetCursor();
  const coverGame = games[coverIdx] ?? games[0];
  const leadGame = games[0];
  const midGames = games.slice(1, 3);
  const catalogGames = games.slice(3);

  const stepCover = (delta: number) => {
    setCoverIdx((prev) => (prev + delta + games.length) % games.length);
  };

  return (
    <main id="main" className="mag-home">
      {/* 杂志封面跨页 · COVER SPREAD */}
      <section className="mag-cover" aria-labelledby="mag-cover-title">
        <div className="mag-container">
          <div className="mag-masthead">
            <div className="mag-masthead-meta">
              <span>ISSUE NO. 07</span>
              <span>WINTER 2026 · SPECIAL EDITION</span>
              <span>CURATED BY {person.name.toUpperCase()}</span>
            </div>
            <h1 id="mag-cover-title" className="mag-masthead-title">
              游艺与造物特辑
              <span>PLAYABLE WEB &amp; OPEN SOURCE</span>
            </h1>
          </div>

          <div className="mag-cover-spread">
            {/* 左栏：杂志目录与编者按 */}
            <aside className="mag-toc-col">
              <p className="mag-col-label">CONTENTS / 本期目录</p>
              <ol className="mag-toc-list">
                <li>
                  <a href="#mag-games">
                    <span className="mag-toc-pg">P.01</span>
                    <strong>{games.length} 款浏览器独立游戏</strong>
                    <em>点开即玩，从水墨江南到 WebGPU 深海</em>
                  </a>
                </li>
                <li>
                  <a href="#mag-lab">
                    <span className="mag-toc-pg">P.02</span>
                    <strong>{labProjects.length} 项开源工具与实验</strong>
                    <em>C++ 可视化、AI Agent 技能与图形交互</em>
                  </a>
                </li>
                <li>
                  <a href="#mag-colophon">
                    <span className="mag-toc-pg">P.03</span>
                    <strong>编者与联络方式</strong>
                    <em>邮箱、GitHub 与 CSDN 专栏入口</em>
                  </a>
                </li>
              </ol>

              <div className="mag-editor-note">
                <span className="mag-badge">EDITOR&apos;S NOTE</span>
                <p>
                  把个人主页编成一本可以随手翻阅的独立游艺志。光标已经自动变成 3D 桌宠（当前：{petName}），右上角随时换宠或切风格。
                </p>
                <div className="mag-note-actions">
                  <button
                    type="button"
                    className="mag-btn is-solid"
                    onClick={cycleStyle}
                  >
                    ✦ 切到 {nextMeta.label}
                  </button>
                  <button
                    type="button"
                    className="mag-btn"
                    onClick={togglePicker}
                    data-pet-trigger
                  >
                    换桌宠 ({pets.length})
                  </button>
                </div>
              </div>
            </aside>

            {/* 中栏：可翻页杂志封面主视觉 */}
            <div className="mag-cover-stage">
              <div className="mag-cover-frame">
                <a
                  href={playUrl(coverGame)}
                  target="_blank"
                  rel="noreferrer"
                  className="mag-cover-photo"
                  aria-label={`试玩封面作品 ${coverGame.title}`}
                >
                  <img
                    src={coverUrl(coverGame)}
                    alt={coverGame.coverAlt}
                    width={1280}
                    height={720}
                  />
                  <div className="mag-cover-overlay">
                    <span className="mag-cover-kicker">
                      COVER STORY · {String(coverIdx + 1).padStart(2, "0")} /{" "}
                      {String(games.length).padStart(2, "0")}
                    </span>
                    <h2>{coverGame.title}</h2>
                    <p>{coverGame.hook || coverGame.desc}</p>
                  </div>
                </a>

                <div className="mag-cover-bar">
                  <span className="mag-cover-en">{coverGame.en}</span>
                  <div className="mag-cover-controls">
                    <button
                      type="button"
                      onClick={() => stepCover(-1)}
                      aria-label="上一张封面"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={() => stepCover(1)}
                      aria-label="下一张封面"
                    >
                      →
                    </button>
                    <a
                      href={playUrl(coverGame)}
                      target="_blank"
                      rel="noreferrer"
                      className="mag-cover-play"
                    >
                      ▶ 试玩 ↗
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* 右栏：日杂竖排腰封与关键数字 */}
            <aside className="mag-spine-col">
              <div className="mag-vertical-strip" aria-hidden="true">
                特集・ブラウザで遊ぶ独立開発の世界
              </div>
              <div className="mag-stat-stack">
                <div>
                  <strong>{String(games.length).padStart(2, "0")}</strong>
                  <span>PLAYABLE GAMES</span>
                </div>
                <div>
                  <strong>{String(labProjects.length).padStart(2, "0")}</strong>
                  <span>OPEN SOURCE</span>
                </div>
                <div>
                  <strong>12</strong>
                  <span>3D PET CURSORS</span>
                </div>
              </div>
              <a
                className="mag-btn is-accent"
                href={showcaseUrl()}
                target="_blank"
                rel="noreferrer"
              >
                进入完整游戏橱窗 ↗
              </a>
            </aside>
          </div>
        </div>
      </section>

      {/* FEATURE 01 · 非对称杂志跨页游戏图鉴 */}
      <section id="mag-games" className="mag-section" aria-labelledby="mag-games-title">
        <div className="mag-container">
          <header className="mag-sec-head">
            <div>
              <span className="mag-sec-label">FEATURE 01 / GAME LOOKBOOK</span>
              <h2 id="mag-games-title">
                七个打开即玩的世界<span>。</span>
              </h2>
            </div>
            <Link href="/games" className="mag-more-link">
              ALL {games.length} ARCHIVES ↗
            </Link>
          </header>

          {/* 01 头条跨页 */}
          {leadGame ? (
            <article className="mag-feature-lead">
              <a
                href={playUrl(leadGame)}
                target="_blank"
                rel="noreferrer"
                className="mag-lead-photo"
              >
                <img
                  src={coverUrl(leadGame)}
                  alt={leadGame.coverAlt}
                  width={1280}
                  height={720}
                />
                <span className="mag-fig-num">FIG. 01</span>
              </a>
              <div className="mag-lead-copy">
                <div className="mag-item-kicker">
                  <span>01 / PICK OF THE ISSUE</span>
                  <span>{leadGame.route}</span>
                </div>
                <h3>{leadGame.title}</h3>
                <p className="mag-item-en">{leadGame.en}</p>
                <p className="mag-item-desc">{leadGame.desc}</p>
                <div className="mag-spec-row">
                  {leadGame.tech.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                  <span>{leadGame.size}</span>
                </div>
                <div className="mag-item-actions">
                  <a
                    className="mag-btn is-accent"
                    href={playUrl(leadGame)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    ▶ 浏览器直玩
                  </a>
                  {playUrl(leadGame, "backup") ? (
                    <a
                      className="mag-btn"
                      href={playUrl(leadGame, "backup")}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {catalog.backupLabel} ↗
                    </a>
                  ) : null}
                  {!leadGame.private && leadGame.source ? (
                    <a
                      className="mag-btn"
                      href={leadGame.source}
                      target="_blank"
                      rel="noreferrer"
                    >
                      GitHub ↗
                    </a>
                  ) : null}
                </div>
              </div>
            </article>
          ) : null}

          {/* 02–03 双栏中跨页 */}
          <div className="mag-mid-grid">
            {midGames.map((game, i) => {
              const num = String(i + 2).padStart(2, "0");
              const backup = playUrl(game, "backup");
              return (
                <article className="mag-mid-card" key={game.slug}>
                  <div className="mag-mid-head">
                    <span className="mag-big-num">{num}</span>
                    <div>
                      <p className="mag-item-en">{game.en}</p>
                      <h3>{game.title}</h3>
                    </div>
                  </div>
                  <a
                    href={playUrl(game)}
                    target="_blank"
                    rel="noreferrer"
                    className="mag-card-photo"
                  >
                    <img
                      src={coverUrl(game)}
                      alt={game.coverAlt}
                      width={1280}
                      height={720}
                      loading="lazy"
                    />
                  </a>
                  <p className="mag-item-desc">{game.hook || game.desc}</p>
                  <div className="mag-spec-row">
                    {game.tech.slice(0, 3).map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                  <div className="mag-item-actions">
                    <a
                      className="mag-btn is-solid"
                      href={playUrl(game)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      ▶ 试玩
                    </a>
                    {backup ? (
                      <a
                        className="mag-btn"
                        href={backup}
                        target="_blank"
                        rel="noreferrer"
                      >
                        备用 ↗
                      </a>
                    ) : null}
                    {!game.private && game.source ? (
                      <a
                        className="mag-btn"
                        href={game.source}
                        target="_blank"
                        rel="noreferrer"
                      >
                        源码 ↗
                      </a>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>

          {/* 04–07 策展四栏目录 */}
          <div className="mag-catalog-grid">
            {catalogGames.map((game, i) => {
              const num = String(i + 4).padStart(2, "0");
              return (
                <article className="mag-cat-card" key={game.slug}>
                  <div className="mag-cat-top">
                    <span>NO.{num}</span>
                    <span>{game.genre || game.route}</span>
                  </div>
                  <a
                    href={playUrl(game)}
                    target="_blank"
                    rel="noreferrer"
                    className="mag-cat-photo"
                  >
                    <img
                      src={coverUrl(game)}
                      alt={game.coverAlt}
                      width={1280}
                      height={720}
                      loading="lazy"
                    />
                  </a>
                  <h3>{game.title}</h3>
                  <p>{game.hook || game.desc}</p>
                  <div className="mag-cat-foot">
                    <a
                      href={playUrl(game)}
                      target="_blank"
                      rel="noreferrer"
                      className="mag-cat-play"
                    >
                      ▶ PLAY ↗
                    </a>
                    {!game.private && game.source ? (
                      <a
                        href={game.source}
                        target="_blank"
                        rel="noreferrer"
                      >
                        CODE ↗
                      </a>
                    ) : (
                      <span className="mag-private-tag">BUILD ONLY</span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURE 02 · 开源实验室索引 */}
      <section id="mag-lab" className="mag-section" aria-labelledby="mag-lab-title">
        <div className="mag-container">
          <header className="mag-sec-head">
            <div>
              <span className="mag-sec-label">FEATURE 02 / OPEN SOURCE INDEX</span>
              <h2 id="mag-lab-title">
                开源工具与实验室<span>。</span>
              </h2>
            </div>
            <Link href="/lab" className="mag-more-link">
              VIEW LAB INDEX ↗
            </Link>
          </header>

          <div className="mag-lab-list">
            {labProjects.map((project, idx) => (
              <article className="mag-lab-row" key={project.slug}>
                <span className="mag-lab-idx">
                  LAB.{String(idx + 1).padStart(2, "0")}
                </span>
                <div className="mag-lab-main">
                  <div className="mag-lab-title-row">
                    <h3>
                      <Link href={projectPath(project)}>{project.title}</Link>
                    </h3>
                    <span className="mag-lab-eyebrow">{project.eyebrow}</span>
                  </div>
                  <p>{project.summary}</p>
                  <div className="mag-spec-row">
                    {project.stack.map((s) => (
                      <span key={s}>{s}</span>
                    ))}
                  </div>
                </div>
                <div className="mag-lab-preview">
                  {project.image ? (
                    <Link href={projectPath(project)}>
                      <img
                        src={asset(project.image)}
                        alt={project.imageAlt || project.title}
                        width={400}
                        height={225}
                        loading="lazy"
                      />
                    </Link>
                  ) : (
                    <Link
                      href={projectPath(project)}
                      className="mag-lab-mono-box"
                    >
                      <span>{project.focus}</span>
                      <strong>{project.outcome}</strong>
                    </Link>
                  )}
                </div>
                <div className="mag-lab-cta">
                  <Link href={projectPath(project)} className="mag-btn">
                    阅读详情 →
                  </Link>
                  {project.source ? (
                    <a
                      href={project.source}
                      target="_blank"
                      rel="noreferrer"
                      className="mag-btn is-solid"
                    >
                      ★ Star ↗
                    </a>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* COLOPHON · 編集後記 */}
      <section id="mag-colophon" className="mag-section mag-colophon" aria-labelledby="mag-colophon-title">
        <div className="mag-container">
          <div className="mag-imprint">
            <div className="mag-imprint-head">
              <span className="mag-sec-label">COLOPHON / 編集後記与联络</span>
              <h2 id="mag-colophon-title">
                感谢翻阅本期 {person.name} 独立志。
              </h2>
              <p>
                专注浏览器游戏、实时图形与顺手的开源工具。欢迎通过邮件交流合作、分享反馈，或者去 GitHub 点一颗 Star。
              </p>
            </div>
            <div className="mag-imprint-grid">
              <div>
                <span>EMAIL</span>
                <a href={`mailto:${person.email}`}>{person.email}</a>
                <CopyEmailButton className="mag-btn" label="一键复制邮箱" />
              </div>
              <div>
                <span>GITHUB</span>
                <a href={person.github} target="_blank" rel="noreferrer">
                  @{person.githubHandle} ↗
                </a>
                <p>全部公开源码与游戏仓库</p>
              </div>
              <div>
                <span>BLOG &amp; ABOUT</span>
                <a href={person.blog} target="_blank" rel="noreferrer">
                  CSDN 技术专栏 ↗
                </a>
                <Link href="/about" className="mag-more-link">
                  关于 {person.name} →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { games, catalog, coverUrl, playUrl, showcaseUrl } from "@/content/games";
import { labProjects, projectPath } from "@/content/projects";
import { person } from "@/lib/site";
import { asset } from "@/lib/asset";
import { CopyEmailButton, useSiteStyle } from "@/components/style-provider";
import { usePetCursor } from "@/components/pet-cursor";

const CN_NUMS = ["壹", "贰", "叁", "肆", "伍", "陆", "柒", "捌", "玖"];

export function HomeInk() {
  const [activeIdx, setActiveIdx] = useState(0);
  const { cycleStyle, nextMeta } = useSiteStyle();
  const { petName, togglePicker, pets } = usePetCursor();
  const activeGame = games[activeIdx] ?? games[0];
  const activeBackup = playUrl(activeGame, "backup");

  return (
    <main id="main" className="ink-home">
      {/* 卷首 · 墨韵山海开篇 */}
      <section className="ink-hero" aria-labelledby="ink-hero-title">
        <div className="ink-hero-backdrop" aria-hidden="true">
          <img
            src={asset("/images/ink-landscape.jpg")}
            alt=""
            className="ink-landscape-img"
            width={1400}
            height={787}
          />
        </div>

        <div className="ink-container ink-hero-grid">
          <div className="ink-hero-copy">
            <p className="ink-kicker">
              <span className="ink-seal-inline" aria-hidden="true">
                游艺
              </span>
              <span>卷首题跋 · PENPEN STUDIO</span>
            </p>

            <h1 id="ink-hero-title" className="ink-display">
              山海入画，
              <br />
              <span>代码生境。</span>
            </h1>

            <p className="ink-lead">
              这里是 <strong>{person.name}</strong> 的数字游艺馆：收录{" "}
              {games.length} 款浏览器即点即玩的独立游戏，以及{" "}
              {labProjects.length} 项持续打磨的开源工具与图形实验。
              画卷之上还有一只实时跟随光标的 3D 小宠（当前：{petName}）陪你同游。
            </p>

            <div className="ink-hero-actions">
              <a
                className="ink-btn is-primary"
                href={showcaseUrl()}
                target="_blank"
                rel="noreferrer"
              >
                ▶ 展卷试玩 {games.length} 款游戏
              </a>
              <button
                type="button"
                className="ink-btn"
                onClick={cycleStyle}
              >
                ✦ 切换画风 → {nextMeta.label}
              </button>
              <button
                type="button"
                className="ink-btn is-ghost"
                onClick={togglePicker}
                data-pet-trigger
              >
                换一只桌宠（{pets.length}）
              </button>
            </div>

            <dl className="ink-metrics">
              <div>
                <dt>{CN_NUMS[games.length - 1] ?? games.length}</dt>
                <dd>款浏览器可玩作品</dd>
              </div>
              <div>
                <dt>{CN_NUMS[labProjects.length - 1] ?? labProjects.length}</dt>
                <dd>项公开开源工具</dd>
              </div>
              <div>
                <dt>拾贰</dt>
                <dd>只 3D 光标桌宠</dd>
              </div>
            </dl>
          </div>

          <aside className="ink-hero-colophon" aria-label="卷首诗签">
            <div className="ink-vertical-poem">
              <p>烟雨江南落青石</p>
              <p>幽林深海寄星光</p>
              <p>代码作墨屏为纸</p>
              <p>一方画卷任君游</p>
            </div>
            <div className="ink-hero-stamp" aria-hidden="true">
              <span>墨</span>
              <span>游</span>
            </div>
          </aside>
        </div>
      </section>

      {/* 卷壹 · 游艺画廊（画框舞台 + 竖排题签目录） */}
      <section id="games" className="ink-section" aria-labelledby="ink-games-title">
        <div className="ink-container">
          <header className="ink-sec-head">
            <div className="ink-sec-title-wrap">
              <span className="ink-sec-num" aria-hidden="true">
                卷壹
              </span>
              <div>
                <p className="ink-sec-eyebrow">PLAYABLE ARCADE · 浏览器直玩</p>
                <h2 id="ink-games-title">游艺画廊</h2>
              </div>
            </div>
            <Link href="/games" className="ink-link">
              查看全部 {games.length} 款游戏档案 →
            </Link>
          </header>

          <div className="ink-gallery">
            <div className="ink-frame-stage" role="tabpanel" aria-live="polite">
              <div className="ink-frame-inner">
                <a
                  className="ink-painting-wrap"
                  href={playUrl(activeGame)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`在新窗口试玩 ${activeGame.title}`}
                >
                  <img
                    src={coverUrl(activeGame)}
                    alt={activeGame.coverAlt}
                    width={1280}
                    height={720}
                  />
                  <span className="ink-painting-seal">
                    {activeGame.genre || activeGame.route}
                  </span>
                  <span className="ink-painting-play">▶ 入画试玩</span>
                </a>

                <div className="ink-frame-caption">
                  <div className="ink-frame-meta">
                    <span className="ink-frame-idx">
                      第{CN_NUMS[activeIdx] ?? activeIdx + 1}幅 · {activeGame.en}
                    </span>
                    <span className="ink-frame-size">{activeGame.size}</span>
                  </div>
                  <h3>{activeGame.title}</h3>
                  <p className="ink-frame-desc">{activeGame.desc}</p>

                  <div className="ink-tag-row">
                    {activeGame.tech.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>

                  <div className="ink-keys-row" aria-label="操作方式">
                    {activeGame.keys.map((k) => (
                      <kbd key={k}>{k}</kbd>
                    ))}
                  </div>

                  <div className="ink-frame-actions">
                    <a
                      className="ink-btn is-primary"
                      href={playUrl(activeGame)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      ▶ 立即试玩
                    </a>
                    {activeBackup ? (
                      <a
                        className="ink-btn"
                        href={activeBackup}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {catalog.backupLabel} ↗
                      </a>
                    ) : null}
                    {!activeGame.private && activeGame.source ? (
                      <a
                        className="ink-btn is-ghost"
                        href={activeGame.source}
                        target="_blank"
                        rel="noreferrer"
                      >
                        GitHub 源码 ↗
                      </a>
                    ) : (
                      <span className="ink-private-note">仅公开构建试玩</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div
              className="ink-scroll-list"
              role="tablist"
              aria-label="选择画卷作品"
            >
              {games.map((game, idx) => {
                const selected = idx === activeIdx;
                return (
                  <button
                    key={game.slug}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    className={`ink-scroll-item ${selected ? "is-active" : ""}`}
                    onClick={() => setActiveIdx(idx)}
                  >
                    <span className="ink-scroll-num">
                      {CN_NUMS[idx] ?? idx + 1}
                    </span>
                    <img
                      src={coverUrl(game)}
                      alt=""
                      width={120}
                      height={68}
                      loading="lazy"
                    />
                    <span className="ink-scroll-copy">
                      <strong>{game.title}</strong>
                      <em>{game.genre || game.route}</em>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 卷贰 · 造物手记（开源与图形实验） */}
      <section id="lab" className="ink-section" aria-labelledby="ink-lab-title">
        <div className="ink-container">
          <header className="ink-sec-head">
            <div className="ink-sec-title-wrap">
              <span className="ink-sec-num" aria-hidden="true">
                卷贰
              </span>
              <div>
                <p className="ink-sec-eyebrow">OPEN SOURCE &amp; CRAFT · 开源造物</p>
                <h2 id="ink-lab-title">造物手记</h2>
              </div>
            </div>
            <Link href="/lab" className="ink-link">
              浏览全部开源项目 →
            </Link>
          </header>

          <div className="ink-lab-grid">
            {labProjects.map((project, idx) => (
              <article className="ink-folio" key={project.slug}>
                <div className="ink-folio-top">
                  <span className="ink-folio-num">
                    手记 · {CN_NUMS[idx] ?? idx + 1}
                  </span>
                  <span className="ink-folio-eyebrow">{project.eyebrow}</span>
                </div>

                {project.image ? (
                  <Link href={projectPath(project)} className="ink-folio-media">
                    <img
                      src={asset(project.image)}
                      alt={project.imageAlt || project.title}
                      width={1600}
                      height={900}
                      loading="lazy"
                    />
                  </Link>
                ) : (
                  <Link href={projectPath(project)} className="ink-folio-plaque">
                    <span className="ink-plaque-repo">
                      github.com/{person.githubHandle}/
                      {project.slug === "boss-and-company"
                        ? "BossAndCompany"
                        : project.slug}
                    </span>
                    <strong>{project.title}</strong>
                    <em>{project.outcome}</em>
                  </Link>
                )}

                <div className="ink-folio-body">
                  <h3>
                    <Link href={projectPath(project)}>{project.title}</Link>
                  </h3>
                  <p>{project.summary}</p>
                  <div className="ink-tag-row">
                    {project.stack.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                  <div className="ink-folio-links">
                    <Link href={projectPath(project)} className="ink-link">
                      阅读详记 →
                    </Link>
                    {project.source ? (
                      <a
                        href={project.source}
                        target="_blank"
                        rel="noreferrer"
                        className="ink-star"
                      >
                        ★ GitHub ↗
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 卷叁 · 鸿雁传书（极简关于与联系牌记） */}
      <section id="about" className="ink-section ink-colophon-sec" aria-labelledby="ink-about-title">
        <div className="ink-container">
          <div className="ink-colophon-card">
            <div className="ink-colophon-left">
              <p className="ink-sec-eyebrow">卷叁 · 牌记与传书</p>
              <h2 id="ink-about-title">
                写图形、造游戏，
                <br />
                也乐于结识同好。
              </h2>
              <p>
                {person.name} 是一间保持轻盈的独立数字工坊——不放冗长履历，只留下可玩的作品、可复用的开源工具，以及一只陪你逛网页的小宠物。欢迎交流独立游戏、WebGL / WebGPU 图形实验或开源协作。
              </p>
              <div className="ink-hero-actions">
                <a className="ink-btn is-primary" href={`mailto:${person.email}`}>
                  鸿雁传书 · 发邮件
                </a>
                <CopyEmailButton className="ink-btn" />
                <Link className="ink-btn is-ghost" href="/about">
                  极简关于 →
                </Link>
              </div>
            </div>

            <div className="ink-colophon-right">
              <div className="ink-contact-item">
                <span>EMAIL</span>
                <a href={`mailto:${person.email}`}>{person.email}</a>
              </div>
              <div className="ink-contact-item">
                <span>GITHUB</span>
                <a href={person.github} target="_blank" rel="noreferrer">
                  github.com/{person.githubHandle} ↗
                </a>
              </div>
              <div className="ink-contact-item">
                <span>BLOG</span>
                <a href={person.blog} target="_blank" rel="noreferrer">
                  CSDN 技术笔记 ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

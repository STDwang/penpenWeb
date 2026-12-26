import Link from "next/link";
import { pageMeta } from "@/lib/site";
import {
  catalog,
  coverUrl,
  games,
  playUrl,
  showcaseBackupUrl,
  showcaseUrl,
} from "@/content/games";

export const metadata = pageMeta(
  "游戏橱窗",
  `PenPen 的 ${games.length} 款浏览器可玩作品：涵盖 Three.js、WebGL2、WebGPU、Godot 4 与 Cocos Creator，点开即玩。`,
  "/games",
);

export default function GamesPage() {
  const hasBackup = Boolean(catalog.backupBase);
  const privateCount = games.filter((g) => g.private).length;
  const openCount = games.length - privateCount;

  return (
    <main id="main" className="sub-page">
      <section className="sub-hero">
        <p className="sub-eyebrow">01 / PLAYABLE GAME ARCADE</p>
        <h1>游戏橱窗</h1>
        <p className="sub-lead">
          共收录 {games.length} 款浏览器可直接试玩的独立游戏与实时 3D
          互动作品，覆盖国风建造、竞速、俯视角生存恐怖、WebGPU
          程序化深海、摩托 HMI、暗黑肉鸽与对战消除。无需安装，点开即玩。
        </p>
        <div className="sub-meta-row">
          <span>{games.length} GAMES</span>
          <span>{openCount} OPEN SOURCE</span>
          <span>{privateCount} BUILD-ONLY</span>
          <span>PLAY IN BROWSER</span>
        </div>
      </section>

      <section className="sub-games-grid" aria-label="游戏列表">
        {games.map((game, index) => {
          const backup = playUrl(game, "backup");
          return (
            <article className="sub-game-card" key={game.slug}>
              <div className="sub-game-top">
                <span>NO.{String(index + 1).padStart(2, "0")}</span>
                <span>{game.route}</span>
              </div>
              <a
                className="sub-game-cover"
                href={playUrl(game)}
                target="_blank"
                rel="noreferrer"
                tabIndex={-1}
              >
                <img
                  src={coverUrl(game)}
                  alt={game.coverAlt}
                  width={1280}
                  height={720}
                  loading={index < 2 ? "eager" : "lazy"}
                />
              </a>
              <div className="sub-game-body">
                <div className="sub-game-title">
                  <h2>{game.title}</h2>
                  <span>{game.en}</span>
                </div>
                <p className="sub-game-desc">{game.desc}</p>
                <div className="sub-tags">
                  {game.tech.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                  <span>{game.size}</span>
                </div>
                <div className="sub-keys" aria-label="操作方式">
                  {game.keys.map((key) => (
                    <kbd key={key}>{key}</kbd>
                  ))}
                </div>
                <div className="sub-actions">
                  <a
                    className="sub-btn is-primary"
                    href={playUrl(game)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`在新窗口试玩 ${game.title}`}
                  >
                    ▶ 直接试玩
                  </a>
                  {backup ? (
                    <a
                      className="sub-btn"
                      href={backup}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {catalog.backupLabel} ↗
                    </a>
                  ) : null}
                  {!game.private && game.source ? (
                    <a
                      className="sub-btn"
                      href={game.source}
                      target="_blank"
                      rel="noreferrer"
                    >
                      GitHub 源码 ↗
                    </a>
                  ) : (
                    <span className="sub-static-tag">仅公开构建试玩</span>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <aside className="sub-notice">
        <p>
          <strong>关于试玩与源码：</strong>
          {catalog.notice}
        </p>
        <p>
          完整游戏橱窗：
          <a href={showcaseUrl()} target="_blank" rel="noreferrer">
            {showcaseUrl()}
          </a>
          {hasBackup ? (
            <>
              {" · "}
              {catalog.backupLabel}：
              <a href={showcaseBackupUrl()} target="_blank" rel="noreferrer">
                {showcaseBackupUrl()}
              </a>
            </>
          ) : null}
        </p>
      </aside>

      <div style={{ marginTop: 28 }}>
        <Link className="sub-btn" href="/">
          ← 返回首页
        </Link>
      </div>
    </main>
  );
}

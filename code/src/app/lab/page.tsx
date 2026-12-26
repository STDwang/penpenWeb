import Link from "next/link";
import { labProjects, projectPath } from "@/content/projects";
import { asset } from "@/lib/asset";
import { pageMeta, person } from "@/lib/site";

export const metadata = pageMeta(
  "开源项目",
  "PenPen 的公开源码工具与图形实验：GPUView、real-talk、BossAndCompany 与 ImagePlayer。",
  "/lab",
);

export default function LabPage() {
  return (
    <main id="main" className="sub-page">
      <section className="sub-hero">
        <p className="sub-eyebrow">02 / OPEN SOURCE &amp; LAB</p>
        <h1>开源项目</h1>
        <p className="sub-lead">
          除了游戏，这里收录我在桌面性能可视化、图像处理和 AI Coding Agent
          工作流方向上公开维护的 {labProjects.length} 个开源项目。如果对你有帮助，欢迎到 GitHub 点一颗 Star 交流。
        </p>
        <div className="sub-meta-row">
          <span>{labProjects.length} REPOSITORIES</span>
          <span>C++ / QT / PYTHON / AGENT SKILL</span>
          <span>OPEN SOURCE</span>
        </div>
      </section>

      <section className="sub-lab-grid" aria-label="开源项目列表">
        {labProjects.map((project, index) => (
          <article className="sub-game-card" key={project.slug}>
            <div className="sub-game-top">
              <span>OSS.{String(index + 1).padStart(2, "0")}</span>
              <span>{project.eyebrow}</span>
            </div>

            {project.image ? (
              <Link href={projectPath(project)} className="sub-game-cover">
                <img
                  src={asset(project.image)}
                  alt={project.imageAlt || project.title}
                  width={1600}
                  height={900}
                  loading={index < 2 ? "eager" : "lazy"}
                />
              </Link>
            ) : (
              <Link href={projectPath(project)} className="sub-code-banner">
                <span>
                  github.com/{person.githubHandle}/
                  {project.slug === "boss-and-company"
                    ? "BossAndCompany"
                    : project.slug}
                </span>
                <strong>{project.title}</strong>
                <em>{project.outcome}</em>
              </Link>
            )}

            <div className="sub-game-body">
              <div className="sub-game-title">
                <h2>
                  <Link href={projectPath(project)}>{project.title}</Link>
                </h2>
                <span>{project.focus}</span>
              </div>
              <p className="sub-game-desc">{project.summary}</p>
              <div className="sub-tags">
                {project.stack.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
              <div className="sub-actions">
                <Link className="sub-btn is-primary" href={projectPath(project)}>
                  阅读项目详情 →
                </Link>
                {project.source ? (
                  <a
                    className="sub-btn"
                    href={project.source}
                    target="_blank"
                    rel="noreferrer"
                  >
                    ★ GitHub ↗
                  </a>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </section>

      <div style={{ marginTop: 28, display: "flex", gap: 10, flexWrap: "wrap" }}>
        <Link className="sub-btn" href="/">
          ← 返回首页
        </Link>
        <a
          className="sub-btn"
          href={person.github}
          target="_blank"
          rel="noreferrer"
        >
          查看全部 GitHub 仓库 ↗
        </a>
      </div>
    </main>
  );
}

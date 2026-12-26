import Link from "next/link";
import { asset } from "@/lib/asset";
import { person } from "@/lib/site";
import { type Project, labProjects, projectPath } from "@/content/projects";
import { DetailToc } from "./detail-toc";
import { Lightbox } from "./lightbox";

export function ProjectDetail({ project: p }: { project: Project }) {
  return (
    <main id="main" className="sub-page">
      <nav className="sub-breadcrumb" aria-label="面包屑">
        <Link href="/">首页</Link>
        <span>/</span>
        <Link href="/lab">开源项目</Link>
        <span>/</span>
        <span>{p.title}</span>
      </nav>

      <section className="sub-hero">
        <p className="sub-eyebrow">{p.eyebrow}</p>
        <h1>{p.title}</h1>
        <p className="sub-lead">{p.summary}</p>
      </section>

      <div className="sub-detail-facts">
        <div>
          <span>ROLE</span>
          <strong>{p.role}</strong>
        </div>
        <div>
          <span>STACK</span>
          <strong>{p.stack.join(" / ")}</strong>
        </div>
        <div>
          <span>HIGHLIGHT</span>
          <strong>{p.outcome}</strong>
        </div>
      </div>

      {p.image ? (
        <figure className="sub-detail-shot">
          <div className="sub-detail-shot-frame">
            <Lightbox
              src={asset(p.image)}
              alt={p.imageAlt || p.title}
              label={`${p.title} 完整截图`}
            >
              <img
                src={asset(p.image)}
                alt={p.imageAlt || p.title}
                width={p.imageSize?.[0] ?? 1600}
                height={p.imageSize?.[1] ?? 900}
              />
              <span className="zoom-hint">放大查看 ↗</span>
            </Lightbox>
          </div>
          {p.imageCaption ? <figcaption>{p.imageCaption}</figcaption> : null}
        </figure>
      ) : null}

      <div className="sub-detail-layout">
        <DetailToc
          items={[
            ...p.sections.map((s, i) => ({
              id: `section-${i + 1}`,
              label: s.title,
            })),
            { id: "boundary", label: "说明与边界" },
          ]}
        />

        <div className="sub-prose">
          {p.sections.map((s, i) => (
            <section key={s.title} id={`section-${i + 1}`}>
              <h2>{s.title}</h2>
              {s.paragraphs.map((t) => (
                <p key={t}>{t}</p>
              ))}
              {s.points ? (
                <ul>
                  {s.points.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}

          {p.screenshots?.length ? (
            <section aria-label="更多截图">
              <h2>更多画面</h2>
              <div style={{ display: "grid", gap: 16 }}>
                {p.screenshots.map((shot) => (
                  <figure key={shot.image} className="sub-detail-shot">
                    <div className="sub-detail-shot-frame">
                      <img
                        src={asset(shot.image)}
                        alt={shot.alt}
                        width={1600}
                        height={900}
                        loading="lazy"
                      />
                    </div>
                    <figcaption>{shot.caption}</figcaption>
                  </figure>
                ))}
              </div>
            </section>
          ) : null}

          <aside id="boundary" className="sub-boundary">
            <p>{p.boundary}</p>
          </aside>

          <div className="sub-actions">
            {p.source ? (
              <a
                className="sub-btn is-primary"
                href={p.source}
                target="_blank"
                rel="noreferrer"
              >
                ★ 查看 GitHub 源码 ↗
              </a>
            ) : null}
            {p.demo ? (
              <a
                className="sub-btn"
                href={p.demo}
                target="_blank"
                rel="noreferrer"
              >
                {p.demoLabel || "打开演示"} ↗
              </a>
            ) : null}
            <Link className="sub-btn" href="/lab">
              ← 返回开源列表
            </Link>
          </div>
        </div>
      </div>

      <aside className="sub-notice" style={{ marginTop: 48 }}>
        <p>
          <strong>更多开源项目：</strong>
          {labProjects
            .filter((q) => q.slug !== p.slug)
            .map((q, idx) => (
              <span key={q.slug}>
                {idx > 0 ? " · " : ""}
                <Link href={projectPath(q)}>{q.title}</Link>
              </span>
            ))}
        </p>
        <p>
          交流或反馈请发邮件至{" "}
          <a href={`mailto:${person.email}`}>{person.email}</a>，或直接前往{" "}
          <a href={person.github} target="_blank" rel="noreferrer">
            GitHub @{person.githubHandle} ↗
          </a>
          。
        </p>
      </aside>
    </main>
  );
}

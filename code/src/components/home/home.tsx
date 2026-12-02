import Link from "next/link";
import { workProjects, labProjects, projectPath } from "@/content/projects";
import { games, playUrl } from "@/content/games";
import { person } from "@/lib/site";
import { asset } from "@/lib/asset";
import { Arrow } from "../ui";
import { HomeHero } from "./home-hero";
import { HomeWork } from "./home-work";
import { HomeArcade } from "./home-arcade";

function SectionHead({ id, index, kicker, title, tail, href, action }: {
  id: string;
  index: string;
  kicker: string;
  title: string;
  tail: string;
  href: string;
  action: string;
}) {
  return (
    <header className="hm-head" data-reveal>
      <span className="hm-head-num" aria-hidden="true">{index}</span>
      <div>
        <p className="future-overline">{index} <span>/</span> {kicker}</p>
        <h2 id={id}>{title}<span>{tail}</span></h2>
      </div>
      <Link className="text-link" href={href}>{action} <Arrow /></Link>
    </header>
  );
}

const labAccents = ["blue", "green", "pink", "yellow"];

export function Home() {
  return (
    <main id="main" className="hm">
      <HomeHero gameCount={games.length} />

      <section id="work" className="hm-section container" aria-labelledby="hm-work-title">
        <SectionHead id="hm-work-title" index="01" kicker="SELECTED ENGINEERING" title="工作成果" tail="，从问题到交付。" href="/work" action="查看全部工程案例" />
        <HomeWork projects={workProjects} />
      </section>

      <section id="lab" className="hm-section container" aria-labelledby="hm-lab-title">
        <SectionHead id="hm-lab-title" index="02" kicker="OPEN SOURCE & LAB" title="开源项目" tail="，欢迎点 Star 交流。" href="/lab" action="查看全部开源与实验" />
        <div className="hm-lab" data-reveal-group>
          {labProjects.map((project, index) => (
            <article className="hm-lab-card" data-accent={labAccents[index % labAccents.length]} data-reveal key={project.slug}>
              <div className="hm-lab-top mono"><span>OSS.{String(index + 1).padStart(2, "0")}</span><span>{project.eyebrow}</span></div>
              {project.image ? (
                <div className="hm-lab-media">
                  <img src={asset(project.image)} alt={project.imageAlt || project.title} width={project.imageSize?.[0] ?? 1600} height={project.imageSize?.[1] ?? 900} loading="lazy" />
                </div>
              ) : (
                <div className="hm-lab-codecover" aria-hidden="true">
                  <span className="mono hm-lab-repo">github.com/STDwang/{project.slug === "boss-and-company" ? "BossAndCompany" : project.slug}</span>
                  <strong className="mono">{project.title}</strong>
                  <span className="hm-lab-outcome">{project.outcome}</span>
                </div>
              )}
              <div className="hm-lab-copy">
                <h3><Link href={projectPath(project)}>{project.title}</Link></h3>
                <p>{project.summary}</p>
                <p className="hm-lab-tags mono">{project.stack.slice(0, 3).map((item) => <span key={item}>{item}</span>)}</p>
                <div className="hm-lab-links">
                  <span className="hm-lab-more" aria-hidden="true">详情 <Arrow /></span>
                  {project.source ? <a className="hm-star-btn" href={project.source} target="_blank" rel="noreferrer">★ Star ↗</a> : null}
                  {project.demo ? <a className="is-demo" href={project.demo} target="_blank" rel="noreferrer">{project.demoLabel || "试玩"} ↗</a> : null}
                </div>
              </div>
            </article>
          ))}
        </div>
        <div className="hm-oss-banner" data-reveal>
          <p>
            <strong>所有非游戏开源工具均持续维护</strong>
            <span>—— 如果 GPUView、real-talk 或 BossAndCompany 对你有帮助，欢迎到 GitHub 点一颗 ★ Star 支持。</span>
          </p>
          <a className="button" href={person.github} target="_blank" rel="noreferrer">★ 前往 GitHub @STDwang <Arrow /></a>
        </div>
      </section>

      <section id="games" className="hm-arcade" aria-labelledby="hm-games-title">
        <div className="container">
          <SectionHead id="hm-games-title" index="03" kicker="GAME ARCADE" title="游戏橱窗" tail="，打开就能玩。" href="/games" action={`全部 ${games.length} 款游戏档案`} />
          <HomeArcade games={games} />
          <noscript>
            <div className="hm-noscript">
              {games.map((game) => <a key={game.slug} href={playUrl(game)}>{game.title} ↗</a>)}
            </div>
          </noscript>
        </div>
      </section>

      <section id="contact" className="hm-section hm-contact container" aria-labelledby="hm-contact-title">
        <div className="hm-contact-card" data-reveal>
          <p className="future-overline">04 <span>/</span> COLLAB &amp; CONTACT</p>
          <h2 id="hm-contact-title">工程底盘与创意，<br /><em>欢迎一起落地。</em></h2>
          <p>既欢迎 HR / 技术团队交流桌面图形、仿真工具链与 AI 工程化岗位，也欢迎合作方探讨 WebGL / Three.js 互动体验、轻游戏原型及 AI Agent 工作流定制。</p>
          <div className="hm-actions">
            <Link className="button hm-dark" href="/resume">查看网页简历 (HR) <Arrow /></Link>
            <a className="button" href={`mailto:${person.email}`}>发邮件聊合作 <Arrow /></a>
            <Link className="button" href="/about">完整经历 <Arrow /></Link>
          </div>
          <span className="hm-contact-mark" aria-hidden="true">✳</span>
        </div>
        <div className="hm-contact-grid" data-reveal-group>
          <div data-reveal>
            <span className="mono">FOR PARTNERS · 可承接合作</span>
            <strong>WebGL / 3D 互动页与浏览器小游戏原型</strong>
          </div>
          <div data-reveal>
            <span className="mono">FOR TEAMS · 工程与 AI 能力</span>
            <strong>C++ / Qt 桌面可视化 · AI Agent 工作流定制</strong>
          </div>
          <div data-reveal>
            <span className="mono">GET IN TOUCH &amp; STAR</span>
            <a href={`mailto:${person.email}`}>{person.email} ↗</a>
            <a href={person.github} target="_blank" rel="noreferrer">GitHub @STDwang（欢迎 ★ Star）↗</a>
            <a href={person.blog} target="_blank" rel="noreferrer">CSDN 技术博客 ↗</a>
          </div>
        </div>
      </section>
    </main>
  );
}

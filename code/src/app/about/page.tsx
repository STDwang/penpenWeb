import Link from "next/link";
import { pageMeta, person } from "@/lib/site";
import { games } from "@/content/games";
import { labProjects } from "@/content/projects";
import { CopyEmailButton } from "@/components/style-provider";

export const metadata = pageMeta(
  "关于",
  `关于 ${person.name}：独立游戏制作、图形与工具开源实验，以及邮件 / GitHub / CSDN 联络方式。`,
  "/about",
);

export default function AboutPage() {
  return (
    <main id="main" className="sub-page">
      <section className="sub-hero">
        <p className="sub-eyebrow">03 / ABOUT PENPEN</p>
        <h1>关于 {person.name}</h1>
        <p className="sub-lead">
          {person.subtitle}
          这里不放冗长的个人履历，只保留我在浏览器里做出的一点好玩的东西、开源代码，以及可以找到我的公开入口。
        </p>
      </section>

      <div className="sub-about-grid">
        <section className="sub-about-card" aria-label="创作方向">
          <h2>平时在折腾什么</h2>
          <ul className="sub-about-list">
            <li>
              <strong>浏览器独立游戏（{games.length} 款可玩）</strong>
              <span>
                用 Three.js、WebGL2、WebGPU、Godot 4 与 Cocos Creator
                做各种风格的小世界——从烟雨江南到深海光柱、从 3D 赛车到暗黑肉鸽，点开链接就能直接玩。
              </span>
            </li>
            <li>
              <strong>开源工具与图形实验（{labProjects.length} 个项目）</strong>
              <span>
                偏好性能清晰、边界明确的小而美工程：C++/Qt 桌面可视化工具、多视图图像交互，以及围绕 AI Coding Agent 沉淀的实用技能包。
              </span>
            </li>
            <li>
              <strong>网页里的小彩蛋</strong>
              <span>
                这个网站支持一键在「水墨国风 / 日式杂志 / 复古桌面 OS」三种截然不同的美术和布局之间切换，还内置了 12 只实时跟随鼠标的 3D 程序化桌宠光标，随时在顶栏换宠。
              </span>
            </li>
          </ul>

          <div className="sub-actions">
            <Link className="sub-btn is-primary" href="/games">
              去逛游戏橱窗 →
            </Link>
            <Link className="sub-btn" href="/lab">
              看开源项目 →
            </Link>
          </div>
        </section>

        <aside className="sub-contact-card" aria-label="联系方式与外链">
          <h2>找到我</h2>
          <div className="sub-contact-row">
            <span>GOOGLE MAIL</span>
            <a href={`mailto:${person.email}`}>{person.email}</a>
          </div>
          <div className="sub-contact-row">
            <span>GITHUB</span>
            <a href={person.github} target="_blank" rel="noreferrer">
              github.com/{person.githubHandle} ↗
            </a>
          </div>
          <div className="sub-contact-row">
            <span>CSDN BLOG</span>
            <a href={person.blog} target="_blank" rel="noreferrer">
              CSDN 技术专栏 ↗
            </a>
          </div>

          <div className="sub-actions">
            <a className="sub-btn is-primary" href={`mailto:${person.email}`}>
              发邮件联系
            </a>
            <CopyEmailButton className="sub-btn" label="一键复制邮箱" />
          </div>
        </aside>
      </div>
    </main>
  );
}

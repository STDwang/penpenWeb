import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="sub-page">
      <section className="sub-hero">
        <p className="sub-eyebrow">404 / ROUTE NOT FOUND</p>
        <h1>这条路径还没有建好。</h1>
        <p className="sub-lead">
          当前页面不存在或已迁移。你可以回到首页切换三种网站风格，或者直接去逛游戏橱窗与开源项目。
        </p>
        <div className="sub-actions" style={{ marginTop: 24 }}>
          <Link className="sub-btn is-primary" href="/">
            返回首页 →
          </Link>
          <Link className="sub-btn" href="/games">
            浏览游戏橱窗
          </Link>
          <Link className="sub-btn" href="/lab">
            浏览开源项目
          </Link>
        </div>
      </section>
    </main>
  );
}

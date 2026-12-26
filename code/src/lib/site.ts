import type { Metadata } from "next";
import { BASE_PATH } from "@/lib/asset";

export const person = {
  name: "PenPen",
  cnMark: "彭",
  tagline: "独立游戏 · 开源工具 · 图形实验",
  subtitle: "在浏览器里造世界，也写趁手的工程工具。",
  email: "emilycarterclaude@gmail.com",
  github: "https://github.com/STDwang",
  githubHandle: "STDwang",
  blog: "https://blog.csdn.net/qq_47898198",
};

const configuredOrigin = process.env.SITE_URL?.trim();

export const productionUrl = configuredOrigin
  ? configuredOrigin.endsWith("/")
    ? configuredOrigin
    : `${configuredOrigin}/`
  : undefined;

export const indexable = Boolean(productionUrl);

export const siteUrl = productionUrl
  ? new URL(productionUrl).origin
  : "http://localhost:3000";

export function absoluteUrl(path: string) {
  const isFile = /\.[a-z0-9]+$/i.test(path);
  const suffix = isFile
    ? path
    : path === "/"
      ? "/"
      : `${path.replace(/\/+$/, "")}/`;
  return new URL(`${BASE_PATH}${suffix}`, siteUrl).href;
}

export function pageMeta(
  title: string,
  description: string,
  path: string,
): Metadata {
  return {
    title,
    description,
    alternates: productionUrl
      ? { canonical: absoluteUrl(path) }
      : undefined,
    openGraph: {
      title: `${title} · ${person.name}`,
      description,
      url: absoluteUrl(path),
      type: "website",
      locale: "zh_CN",
      images: [
        {
          url: absoluteUrl("/social-card.png"),
          width: 1200,
          height: 630,
        },
      ],
    },
  };
}

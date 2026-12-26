import type { Metadata } from "next";
import {
  IBM_Plex_Mono,
  Inter,
  Ma_Shan_Zheng,
  Noto_Serif_SC,
  Silkscreen,
} from "next/font/google";
import { StyleProvider } from "@/components/style-provider";
import { PetCursorProvider } from "@/components/pet-cursor";
import { SiteChrome } from "@/components/site-chrome";
import { absoluteUrl, indexable, person, siteUrl } from "@/lib/site";
import { asset } from "@/lib/asset";
import "./globals.css";
import "./style-ink.css";
import "./style-magazine.css";
import "./style-retro.css";

const sans = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

const serifCn = Noto_Serif_SC({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-serif-cn",
  display: "swap",
  preload: false,
});

const calligraphy = Ma_Shan_Zheng({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-calligraphy",
  display: "swap",
  preload: false,
});

const pixel = Silkscreen({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-pixel",
  display: "swap",
});

const STYLE_BOOT_SCRIPT = `try{var p=new URLSearchParams(location.search).get('style');var s=p||localStorage.getItem('penpen-style');document.documentElement.dataset.style=(s==='ink'||s==='magazine'||s==='retro')?s:'ink';}catch(e){document.documentElement.dataset.style='ink';}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${person.name} · ${person.tagline}`,
    template: `%s · ${person.name}`,
  },
  description:
    "PenPen 的个人空间：7 款浏览器即点即玩的独立游戏、开源工具实验，支持一键切换水墨国风、日式杂志与复古桌面 OS，并内置 3D 桌宠光标。",
  robots: { index: indexable, follow: indexable },
  openGraph: {
    locale: "zh_CN",
    type: "website",
    title: `${person.name} · ${person.tagline}`,
    url: absoluteUrl("/"),
    images: [absoluteUrl("/social-card.png")],
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: asset("/icon.svg") },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="zh-CN"
      data-style="ink"
      suppressHydrationWarning
      className={`${sans.variable} ${mono.variable} ${serifCn.variable} ${calligraphy.variable} ${pixel.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: STYLE_BOOT_SCRIPT }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          跳至主要内容
        </a>
        <StyleProvider>
          <PetCursorProvider>
            <SiteChrome>{children}</SiteChrome>
          </PetCursorProvider>
        </StyleProvider>
      </body>
    </html>
  );
}

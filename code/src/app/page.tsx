import { pageMeta, person } from "@/lib/site";
import { Home as HomePage } from "@/components/home/home";

export const metadata = pageMeta(
  person.tagline,
  "PenPen 的游戏橱窗与开源实验室：浏览器直玩独立游戏、开源项目与 3D 桌宠光标，支持水墨国风、日式杂志与复古桌面 OS 一键切换。",
  "/",
);

export default function Home() {
  return <HomePage />;
}

"use client";

import { useSiteStyle } from "@/components/style-provider";
import { HomeInk } from "./home-ink";
import { HomeMagazine } from "./home-magazine";
import { HomeRetro } from "./home-retro";

export function Home() {
  const { style } = useSiteStyle();

  if (style === "magazine") return <HomeMagazine />;
  if (style === "retro") return <HomeRetro />;
  return <HomeInk />;
}

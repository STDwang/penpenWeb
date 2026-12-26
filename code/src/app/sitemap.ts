import type { MetadataRoute } from "next";
import { labProjects, projectPath } from "@/content/projects";
import { absoluteUrl, indexable } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!indexable) return [];
  return [
    "/",
    "/games",
    "/lab",
    "/about",
    ...labProjects.map(projectPath),
  ].map((path) => ({ url: absoluteUrl(path) }));
}

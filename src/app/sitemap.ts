import type { MetadataRoute } from "next";
import { COURSES } from "@/lib/constants/courses";
import { PUBLIC_WORKSHOPS } from "@/lib/constants/workshops";
import { cohortHref, LANDING_COHORTS } from "@/lib/constants/edition";
import { TEACHERS } from "@/lib/constants/teachers";
import { getBundles } from "@/lib/constants/packs";

const SITE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "https://academy.lacertosus.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, priority: 1.0 },
    { url: `${SITE_URL}/percorso`, lastModified: now, priority: 0.9 },
    { url: `${SITE_URL}/masterclass`, lastModified: now, priority: 0.9 },
    { url: `${SITE_URL}/pack`, lastModified: now, priority: 0.9 },
    ...getBundles().map((b) => ({
      url: `${SITE_URL}/pack/${b.slug}`,
      lastModified: now,
      priority: 0.8,
    })),
    { url: `${SITE_URL}/docenti`, lastModified: now, priority: 0.7 },
    { url: `${SITE_URL}/calendario`, lastModified: now, priority: 0.8 },
  ];

  const courseRoutes: MetadataRoute.Sitemap = COURSES.map((c) => ({
    url: `${SITE_URL}/percorso/${c.slug}`,
    lastModified: now,
    priority: 0.8,
  }));

  const workshopRoutes: MetadataRoute.Sitemap = PUBLIC_WORKSHOPS.map((w) => ({
    url: `${SITE_URL}/masterclass/${w.slug}`,
    lastModified: now,
    priority: 0.7,
  }));

  const cohortRoutes: MetadataRoute.Sitemap = LANDING_COHORTS.map((c) => ({
    url: `${SITE_URL}${cohortHref(c)}`,
    lastModified: now,
    priority: 0.9,
  }));

  const teacherRoutes: MetadataRoute.Sitemap = TEACHERS.map((t) => ({
    url: `${SITE_URL}/docenti/${t.slug}`,
    lastModified: now,
    priority: 0.5,
  }));

  return [
    ...staticRoutes,
    ...cohortRoutes,
    ...courseRoutes,
    ...workshopRoutes,
    ...teacherRoutes,
  ];
}

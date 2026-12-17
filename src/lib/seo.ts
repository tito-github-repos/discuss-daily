import type { Metadata } from "next";

export const SITE_URL = "https://www.discussdaily.co.in";

export function pageMeta(title: string, description: string, path: string): Metadata {
  const image = "/img/hero.png";
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title, description, url: path,
      siteName: "Discuss Daily", type: "website", locale: "en_IN",
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
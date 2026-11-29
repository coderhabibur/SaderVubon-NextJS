import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getSiteIconUrl } from "@/lib/woocommerce";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const siteIconUrl = await getSiteIconUrl();

  return {
    name: `${siteConfig.name} - ${siteConfig.englishName}`,
    short_name: siteConfig.englishName,
    description: siteConfig.description,
    start_url: "/",
    display: "standalone",
    background_color: "#062b1e",
    theme_color: "#062b1e",
    orientation: "portrait",
    icons: siteIconUrl
      ? [
          {
            src: siteIconUrl,
            sizes: "512x512",
            type: "image/png",
          },
        ]
      : [
          {
            src: "/favicon.svg",
            sizes: "any",
            type: "image/svg+xml",
          },
        ],
  };
}

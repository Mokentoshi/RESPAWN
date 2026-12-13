import { base } from "./data";
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/editor/", "/profile/", "/saved/"],
    },
    sitemap: base + "/sitemap.xml",
  };
}
export const dynamic = "force-static";

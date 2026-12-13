import { base, routes } from "./data";
export default function sitemap() {
  return Object.keys(routes)
    .filter((x) => !["editor", "profile", "saved"].includes(x))
    .map((p) => ({ url: base + "/" + (p ? p + "/" : "") }));
}
export const dynamic = "force-static";

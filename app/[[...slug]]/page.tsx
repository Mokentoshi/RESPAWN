import { routes, posts, games, base } from "../data";
import { Screen } from "../ui";
import { notFound } from "next/navigation";
type Props = { params: Promise<{ slug?: string[] }> };
export function generateStaticParams() {
  return Object.keys(routes).map((x) => ({ slug: x ? x.split("/") : [] }));
}
export async function generateMetadata({ params }: Props) {
  const p = (await params).slug?.join("/") || "",
    title = routes[p] + " — RESPAWN",
    img =
      posts.find((x) => "read/" + x.id === p)?.img ??
      games.find((x) => "game/" + x.id === p)?.img ??
      0;
  return {
    title,
    alternates: { canonical: "/" + p },
    openGraph: { title, locale: "ru_RU", images: ["/" + img + ".webp"] },
  };
}
export default async function Page({ params }: Props) {
  const path = (await params).slug?.join("/") || "";
  if (!Object.hasOwn(routes, path)) notFound();
  const p = posts.find((x) => "read/" + x.id === path),
    url = base + "/" + path + "/";
  return (
    <>
      {p && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "Article",
                headline: p.title,
                datePublished: p.date,
                description: p.lead,
                image: base + "/" + p.img + ".webp",
                author: { "@type": "Person", name: p.author },
              },
              {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                itemListElement: ["RESPAWN", p.title].map((name, i) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  name,
                  item: i ? url : base + "/",
                })),
              },
            ]).replaceAll("<", "\\u003c"),
          }}
        />
      )}
      <Screen path={path} />
    </>
  );
}

import "@fontsource-variable/manrope";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "./style.css";
import { Shell } from "./ui";
import { base } from "./data";
export const metadata = {
  metadataBase: new URL(base),
  icons: { icon: "/mark.svg" },
  description:
    "Независимый демонстрационный журнал об играх, технологиях и культуре игровых миров.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}

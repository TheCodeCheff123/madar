import { IBM_Plex_Sans_Arabic, Reem_Kufi, Tenor_Sans } from "next/font/google";
import { UI, type Locale } from "@/lib/content";
import { Header } from "./Header";
import { TransitionProvider } from "./Transition";

const kufi = Reem_Kufi({ subsets: ["arabic", "latin"], variable: "--font-kufi" });
const tenor = Tenor_Sans({ subsets: ["latin"], weight: "400", variable: "--font-tenor" });
const plex = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["300", "400", "500"], variable: "--font-plex" });

export function Shell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={`${kufi.variable} ${tenor.variable} ${plex.variable}`}>
      <body>
        <a className="skip" href="#main">{UI.skip[locale]}</a>
        <TransitionProvider>
          <Header locale={locale} />
          <main id="main">{children}</main>
        </TransitionProvider>
      </body>
    </html>
  );
}

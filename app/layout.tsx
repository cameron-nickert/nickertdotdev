import type { Metadata } from "next";
import "./fonts.css";
import "./globals.css";
import "./reading-room.css";
import "./theme.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  metadataBase: new URL("https://cameron.nickert.dev"),
  title: {
    default: "Cameron Michael Nickert | Portfolio",
    template: "%s | Cameron Michael Nickert"
  },
  description:
    "Senior Software Engineer in payments, building reliable software for small businesses.",
  openGraph: {
    title: "Cameron Michael Nickert | Portfolio",
    description:
      "Senior Software Engineer in payments, building reliable software for small businesses.",
    type: "website"
  },
  robots: {
    index: true,
    follow: true
  }
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-density="comfortable"
      data-intensity="tier-2"
      data-wacky="normal"
      data-theme="dark"
      suppressHydrationWarning
    >
      <head>
        <link rel="preload" href="/fonts/bangers-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/rubik-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem('nickert-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}` }} />
      </head>
      <body>
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        <div className="page">
          <SiteHeader />
          {children}
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { DM_Sans, Federo } from "next/font/google";
import { cn } from "@/shared/utils/classname";
import { TemplateScriptLoader } from "@/shared/ui/template-script-loader";
import "@/shared/styles/globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap"
});

const federo = Federo({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-federo",
  display: "swap"
});

const cssFiles = [
  "/assets/css/bootstrap.min.css",
  "/assets/css/fontawesome-pro.min.css",
  "/assets/css/flaticon-exdos.css",
  "/assets/css/magnific-popup.css",
  "/assets/css/swiper-bundle.min.css",
  "/assets/css/style.css"
];

const templateScripts = [
  "/assets/js/jquery-3.7.1.min.js",
  "/assets/js/bootstrap.bundle.min.js",
  "/assets/js/gsap.js",
  "/assets/js/scroll-to-plugin.js",
  "/assets/js/scroll-trigger.js",
  "/assets/js/scroll-smoother.js",
  "/assets/js/split-text.js",
  "/assets/js/isotope.pkgd.min.js",
  "/assets/js/imagesloaded.pkgd.min.js",
  "/assets/js/jquery.magnific-popup.min.js",
  "/assets/js/swiper-bundle.min.js",
  "/assets/js/jarallax.min.js",
  "/assets/js/nice-select.js",
  "/assets/js/wow.js",
  "/assets/js/mobile-menu-scripts.js",
  "/assets/js/main.js",
  "/assets/js/ajax-form.js"
];

export const metadata: Metadata = {
  title: {
    default: "Creative Studio",
    template: "%s | Creative Studio"
  },
  description: "Creative Studio website template rebuilt in Next.js.",
  icons: {
    icon: "/assets/img/logo/favicon.svg"
  },
  robots: {
    index: true,
    follow: true
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {cssFiles.map((href) => (
          <link key={href} rel="stylesheet" href={href} />
        ))}
      </head>
      <body className={cn("tp-magic-cursor", dmSans.variable, federo.variable)}>
        {children}
        <TemplateScriptLoader scripts={templateScripts} />
      </body>
    </html>
  );
}

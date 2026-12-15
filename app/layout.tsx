import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "Umet Ale — UI/UX Designer, Kathmandu",
  description:
    "Umet Ale, UI/UX designer at Sireto Technology. Five years of product design across SaaS, fintech, and case-management tools, drawn as one working file.",
  openGraph: {
    title: "Umet Ale — UI/UX Designer, Kathmandu",
    description:
      "Five years of product design across SaaS, fintech, and case-management tools, drawn as one working file.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("portfolio-theme");if(t==="dark"){document.documentElement.classList.add("dark")}else{document.documentElement.classList.remove("dark")}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="bg-shell text-chrome-text font-sans antialiased overflow-hidden tracking-[-0.02em]">
        {children}
      </body>
    </html>
  );
}

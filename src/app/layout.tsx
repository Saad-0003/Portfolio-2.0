import { origin } from "@/origin"
import localFont from "next/font/local"
import { ThemeProvider } from "next-themes"
import { Navigation } from "@/components/Navigation"
import { Cursor } from "@/components/Cursor"
import "./globals.css"

const outfit = localFont({ src: "./outfit.woff2", weight: "100 900", display: "swap" })

export const viewport = { themeColor: "#0d0d0e", viewportFit: "cover" }
export const metadata = {
  title: { default: "Saad Ali", template: "%s · Saad Ali" },
  description:
    "Explore Saad Ali’s software, AI projects and interactive graphics. Computer science student in Pakistan.",
  robots: { index: !!origin, follow: !!origin },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={outfit.className}>
      <body>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <a href="#main" className="skip">
            Skip to content
          </a>
          <Navigation />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <Cursor />
        </ThemeProvider>
      </body>
    </html>
  )
}

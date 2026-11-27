import type { Metadata } from "next";
import "./globals.css";
import { fontFaceCss } from "@/lib/theme";

export const metadata: Metadata = {
  title: "Mako",
  applicationName: "Mako",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <style dangerouslySetInnerHTML={{ __html: fontFaceCss() }} />
        {children}
      </body>
    </html>
  );
}

import "./globals.css";
import { ReactNode } from "react";

export const metadata = {
  title: "Logitech Sales Analytics",
  description: "Internal sales analytics portal"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}


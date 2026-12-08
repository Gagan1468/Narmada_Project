import type { Metadata } from "next";
import "leaflet/dist/leaflet.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "NarmadaWatch | Jabalpur River Conservation & NGT Intelligence",
  description:
    "Real-time Narmada river health dashboard, NGT drain diversion digital twin, citizen pollution reporting, and Narmada Mitra AI for Jabalpur.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}

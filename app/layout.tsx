import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import "./globals.css";

// Tipografías del Figma: serif (Lora) para títulos, sans (Inter) para el resto.
// Autoalojadas desde npm (@fontsource-variable): no dependen de Google Fonts al compilar.
const lora = localFont({
  src: "../node_modules/@fontsource-variable/lora/files/lora-latin-wght-normal.woff2",
  variable: "--font-lora",
  weight: "400 700",
});
const inter = localFont({
  src: [
    {
      path: "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
      style: "normal",
    },
    {
      path: "../node_modules/@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2",
      style: "normal",
    },
  ],
  variable: "--font-inter",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: { default: "EcoPunto", template: "%s · EcoPunto" },
  description: "Te decimos en segundos dónde desechar bien tus pilas, electrónicos y aceite usado en Cali.",
};

export const viewport: Viewport = { themeColor: "#234a3a" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${lora.variable} ${inter.variable}`}>
      <body className="min-h-dvh">
        {children}
        {/* Toasts para éxito/error de acciones (nunca window.alert) */}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}

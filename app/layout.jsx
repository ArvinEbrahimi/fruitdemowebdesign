import "./globals.css";
import "../public/assets/smoothies/themes.css";

export const metadata = {
  title: "Necta | The Smoothie Collection",
  description: "Explore four fruit smoothie blends from Necta.",
  icons: { icon: "/assets/smoothies/favicon.png" },
};

export const viewport = { themeColor: "#371923" };

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}

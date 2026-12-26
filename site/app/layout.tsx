import { colors } from "@duke/design";
import "../../apps/web/app/style.css";
import "./site.css";
const title = "Pendoya | More than pet care";
const description =
  "Meet other pet lovers, shop for pet supplies and plan vet visits. See what’s coming to Lagos.";
export const metadata = {
  metadataBase: new URL("https://pendoya.com"),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/favicon.svg", type: "image/svg+xml", sizes: "any" },
    ],
    apple: "/apple-touch-icon.png",
  },
  publisher: "Doova Labs Limited",
  title,
  description,
  openGraph: {
    type: "website",
    siteName: "Pendoya",
    title,
    description,
    images: [
      { url: "/pendoya.jpg", alt: "A pet owner cuddles her golden retriever" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/pendoya.jpg"],
  },
  robots:
    process.env.PENDOYA_PUBLISH === "1"
      ? { index: true, follow: true }
      : { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        style={Object.fromEntries(
          Object.entries(colors).map(([k, v]) => ["--" + k, v]),
        )}
      >
        <main>{children}</main>
      </body>
    </html>
  );
}

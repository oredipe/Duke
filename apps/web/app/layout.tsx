import { colors } from "@duke/design";
import "./style.css";
export const metadata = { title: "Pendoya | Project foundation" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        style={Object.fromEntries(
          Object.entries(colors).map(([key, value]) => ["--" + key, value]),
        )}
      >
        <main>{children}</main>
      </body>
    </html>
  );
}

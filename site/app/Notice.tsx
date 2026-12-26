import Link from "next/link";
import { Logo, theme } from "../../apps/web/ui/Grove";
export const operator = "Doova Labs Limited";
export default function Notice({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="grove notice" style={theme}>
      <Link href="/" aria-label="Pendoya home">
        <Logo />
      </Link>
      <h1>{title}</h1>
      <p>Updated 26 December 2026</p>
      {children}
      <h2>Get in touch</h2>
      <p>
        Email <a href="mailto:hello@pendoya.com">hello@pendoya.com</a> with
        questions about this website.
      </p>
      <nav aria-label="Site information">
        <Link href="/">Home</Link>
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
      </nav>
    </article>
  );
}

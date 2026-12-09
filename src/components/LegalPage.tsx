import Link from "next/link";
import { Navbar } from "@/components/Navbar";

/** The shared frame of the Privacy Policy and Terms pages. */

export const LEGAL_CONTACT = "sodextracker@gmail.com";

export function LegalPage({
  title,
  updated,
  intro,
  children,
}: {
  title: string;
  updated: string;
  intro: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main>
      <Navbar />
      <div className="max-w-[720px] mx-auto px-5 pt-28 pb-16">
        <h1
          className="text-[28px] sm:text-[34px] font-bold tracking-tight leading-none"
          style={{ color: "var(--text)", letterSpacing: "-0.02em" }}
        >
          {title}
        </h1>
        <p className="tag mt-3" style={{ color: "var(--text-muted)" }}>
          SoDEX Tracker · Last updated {updated}
        </p>

        <div className="mt-7 text-[15.5px] leading-relaxed" style={{ color: "var(--text-muted)" }}>
          {intro}
        </div>

        {children}
      </div>
    </main>
  );
}

export function LegalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10 pt-7" style={{ borderTop: "1px solid var(--border-subtle)" }}>
      <h2 className="tag mb-3" style={{ color: "var(--accent)" }}>
        {title}
      </h2>
      <div className="flex flex-col gap-3 text-[14.5px] leading-relaxed" style={{ color: "var(--text-muted)" }}>
        {children}
      </div>
    </section>
  );
}

export const B = ({ children }: { children: React.ReactNode }) => (
  <strong style={{ color: "var(--text)", fontWeight: 600 }}>{children}</strong>
);

export function Mail() {
  return (
    <a href={`mailto:${LEGAL_CONTACT}`} className="underline underline-offset-2" style={{ color: "var(--text)" }}>
      {LEGAL_CONTACT}
    </a>
  );
}

export function InlineLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="underline underline-offset-2" style={{ color: "var(--text)" }}>
      {children}
    </Link>
  );
}

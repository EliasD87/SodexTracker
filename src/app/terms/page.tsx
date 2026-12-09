import type { Metadata } from "next";
import { seo } from "@/lib/seo";
import { B, InlineLink, LegalPage, LegalSection, Mail } from "@/components/LegalPage";

export const metadata: Metadata = seo({
  title: "Terms of Use — SoDEX Tracker",
  description:
    "The terms for using SoDEX Tracker: an independent, read-only analytics site for SoDEX. Not financial advice, no custody of funds, data provided as is.",
  path: "/terms",
});

const UPDATED = "9 December 2026";

export default function Terms() {
  return (
    <LegalPage
      title="Terms of Use"
      updated={UPDATED}
      intro={
        <p>
          These terms apply when you use SoDEX Tracker. By using the site you agree to them. If you
          don&apos;t agree, please don&apos;t use it. They are written to be read, so they are short.
        </p>
      }
    >
      <LegalSection title="What SoDEX Tracker is">
        <p>
          SoDEX Tracker is an <B>independent analytics site</B> that displays publicly available
          data from SoDEX and the ValueChain blockchain. It is <B>not operated by, affiliated with or
          endorsed by</B> SoDEX, SoSoValue, ValueChain or any exchange. Their names, logos and token
          artwork belong to their owners and are shown only to identify their products.
        </p>
      </LegalSection>

      <LegalSection title="Not financial advice">
        <p>
          Everything on this site is <B>for information only</B>. Nothing here is investment,
          financial, trading, tax or legal advice, or a recommendation to buy, sell or hold any
          asset. Leaderboards, rankings, PnL figures and trader profiles describe what happened in
          the past and say nothing reliable about what will happen next.
        </p>
        <p>
          Trading perpetual futures and other crypto assets is high risk, and you can lose more
          than you expect, quickly. Make your own decisions, and consider talking to a licensed
          professional before you trade.
        </p>
      </LegalSection>

      <LegalSection title="The data may be wrong or late">
        <p>
          Figures are gathered from third-party APIs and the blockchain, and some are estimates —
          for example funding accrued, Energy, total value locked and anything labelled
          &ldquo;estimated&rdquo;. Data can be <B>delayed, incomplete or incorrect</B>, and
          sources can stop answering without notice. Always check the source, such as SoDEX itself,
          before you rely on a number.
        </p>
      </LegalSection>

      <LegalSection title="We never hold your funds or keys">
        <p>
          SoDEX Tracker is read-only. It <B>cannot move your funds, place orders or sign
          anything</B> on your behalf. Connecting a wallet only shares its public address with the
          page. We will never ask for your seed phrase or private key: anyone who does is
          attempting to steal from you.
        </p>
        <p>
          The trading terminal is a <B>demo</B>. Its balance, positions and orders are paper money
          kept in your browser, and nothing is sent to SoDEX.
        </p>
      </LegalSection>

      <LegalSection title="Accounts">
        <p>
          An account is optional and only syncs your saved wallets and watchlist. You are
          responsible for keeping your password safe. We may suspend accounts that are used to
          abuse the service.
        </p>
      </LegalSection>

      <LegalSection title="Fair use">
        <p>Please don&apos;t:</p>
        <ul className="flex flex-col gap-1.5 pl-4" style={{ listStyle: "disc" }}>
          <li>overload the site or its API routes, for example with heavy automated scraping;</li>
          <li>try to break, probe or get around its security;</li>
          <li>use it for anything unlawful, or to harass or impersonate anyone;</li>
          <li>present its data or images as official SoDEX material.</li>
        </ul>
        <p>Sharing screenshots and the share cards you make here is welcome.</p>
      </LegalSection>

      <LegalSection title="Links to other sites">
        <p>
          The site links to services we don&apos;t control, including SoDEX, Sodextra and X. Their
          own terms and privacy policies apply there, and we aren&apos;t responsible for them.
        </p>
      </LegalSection>

      <LegalSection title="No warranty, limited liability">
        <p>
          SoDEX Tracker is provided free of charge, <B>&ldquo;as is&rdquo; and &ldquo;as
          available&rdquo;</B>, without any warranty. It may change, pause or shut down at any time.
        </p>
        <p>
          To the fullest extent the law allows, we are not liable for any loss arising from your use
          of the site or reliance on its data, including trading losses, lost profits or lost data.
          Nothing in these terms limits liability that cannot be limited by law.
        </p>
      </LegalSection>

      <LegalSection title="Privacy">
        <p>
          What the site collects, and what stays on your device, is described in the{" "}
          <InlineLink href="/privacy-policy">Privacy Policy</InlineLink>.
        </p>
      </LegalSection>

      <LegalSection title="Changes">
        <p>
          If these terms change, the date at the top of the page is updated. Using the site after a
          change means you accept the new version.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Questions about these terms go to <Mail />.
        </p>
      </LegalSection>
    </LegalPage>
  );
}

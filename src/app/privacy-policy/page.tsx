import type { Metadata } from "next";
import { seo } from "@/lib/seo";
import { B, InlineLink, LegalPage, LegalSection, Mail } from "@/components/LegalPage";

export const metadata: Metadata = seo({
  title: "Privacy Policy — SoDEX Tracker",
  description:
    "What SoDEX Tracker collects, what stays on your device, who processes it, and how to have it deleted.",
  path: "/privacy-policy",
});

const UPDATED = "9 December 2026";

export default function PrivacyPolicy() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated={UPDATED}
      intro={
        <p>
          SoDEX Tracker is an analytics front-end for publicly available SoDEX and blockchain data.
          Most of it works without an account and without collecting anything about you. This page
          describes exactly what is collected when something is, and what never leaves your browser.
        </p>
      }
    >
      <LegalSection title="No cookies, no tracking">
        <p>
          SoDEX Tracker sets <B>no cookies at all</B>, and uses no advertising networks and no
          cross-site trackers. The one analytics tool, described below, is cookieless too. There is
          nothing here to consent to, which is why you are not asked to dismiss a banner.
        </p>
        <p>
          Fonts are served from this domain rather than from Google, so visiting the site does not
          reveal your IP address to a font provider.
        </p>
      </LegalSection>

      <LegalSection title="What stays on your device">
        <p>
          The following are stored in your browser&apos;s local storage and are never transmitted
          anywhere. Clearing your browser data removes them permanently.
        </p>
        <ul className="flex flex-col gap-1.5 pl-4" style={{ listStyle: "disc" }}>
          <li>Your light or dark theme choice.</li>
          <li>Wallet addresses you have recently looked up, so you can return to them.</li>
          <li>Journal entries and the addresses you have saved in the journal.</li>
          <li>Wallet addresses saved to your portfolio while signed out, and which one is active.</li>
          <li>Watchlist entries created while signed out.</li>
          <li>The demo trading terminal&apos;s paper balance, positions and orders.</li>
          <li>Share-card preferences — invite link, background and arrow options.</li>
        </ul>
        <p>
          If you sign in, your browser also keeps a <B>sign-in session</B> in local storage. It is
          sent only to our server, to prove it is you when your saved wallets sync, and is removed
          when you sign out.
        </p>
      </LegalSection>

      <LegalSection title="What is collected if you create an account">
        <p>
          An account is optional. Everything above works without one. If you do sign up, the
          following is stored in our database:
        </p>
        <ul className="flex flex-col gap-1.5 pl-4" style={{ listStyle: "disc" }}>
          <li>
            <B>Your email address and password.</B> The password is stored only in hashed form and is never
            visible to us.
          </li>
          <li>
            <B>Wallet addresses you choose to save</B> to a portfolio or watchlist, together with
            any label you give them and the groups you sort them into.
          </li>
        </ul>
        <p>
          That is the entire set. We do not ask for your name, we do not build a profile, and we do
          not use any of it for advertising, profiling or training machine-learning models.
        </p>
      </LegalSection>

      <LegalSection title="Wallet addresses and public data">
        <p>
          Looking up a wallet address shows information that already exists publicly on-chain and
          in SoDEX&apos;s public APIs. Searching an address does not create a record of it — an
          address is only stored if you deliberately save it to an account.
        </p>
        <p>
          Connecting a wallet only shares its public address with the page. The site never asks
          your wallet to sign anything.
        </p>
      </LegalSection>

      <LegalSection title="Analytics">
        <p>
          We use <B>privacy-friendly web analytics</B> to count page views. It is cookieless, assigns no
          persistent identifier, and reports only aggregate figures. It cannot be used to identify
          or follow an individual visitor.
        </p>
      </LegalSection>

      <LegalSection title="Who processes data for us">
        <ul className="flex flex-col gap-1.5 pl-4" style={{ listStyle: "disc" }}>
          <li>
            <B>Our hosting provider</B> — serves the site and runs the analytics described above. Like any web host, its
            servers process the IP address your browser sends in order to deliver the page.
          </li>
          <li>
            <B>Our database</B> — sign-in, and the storage holding accounts, portfolios and
            watchlists, run by a specialist hosting provider on our behalf.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Services your browser contacts">
        <p>
          Market data and images load directly from the services below. As with any request on the
          web, they receive your IP address in order to respond. We do not share anything else with
          them, and none of them set cookies on this site. SoDEX&apos;s image server may set
          Cloudflare&apos;s security cookie on its own domain, sodex.com, to filter bots.
        </p>
        <ul className="flex flex-col gap-1.5 pl-4" style={{ listStyle: "disc" }}>
          <li>
            <B>SoDEX</B> — public gateway and data APIs, plus token artwork from sodex.com.
          </li>
          <li>
            <B>SoSoValue</B> — token artwork.
          </li>
          <li>
            <B>ValueChain</B> — the public RPC endpoint, read-only, for on-chain balances.
          </li>
          <li>
            <B>Cloudflare Turnstile</B> — only on the account page, when it shows a bot check
            before you sign in or sign up. It checks the request is not automated, without cookies
            for tracking.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="How long it is kept">
        <p>
          Account data is kept until you delete it or ask us to. Local-device data lasts until you
          clear your browser. Aggregate analytics retain no personal data to expire.
        </p>
      </LegalSection>

      <LegalSection title="Your rights">
        <p>
          If you are in the UK, EU or another region with comparable law, you have the right to
          access the data held about you, correct it, have it deleted, receive a copy of it, and
          object to how it is handled. There is no charge, and you do not have to explain why.
        </p>
        <p>
          Email <Mail /> and we will act on it. You may also complain to your local data protection
          authority.
        </p>
      </LegalSection>

      <LegalSection title="Children">
        <p>
          SoDEX Tracker is not directed at children and we do not knowingly collect data from them.
        </p>
      </LegalSection>

      <LegalSection title="Changes">
        <p>If this policy changes, the date at the top of the page is updated.</p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          SoDEX Tracker is operated by Elias. Questions about this policy, or a request about your
          data, go to <Mail />. The rules for using the site are in the{" "}
          <InlineLink href="/terms">Terms of Use</InlineLink>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}

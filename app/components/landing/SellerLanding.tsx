// The single seller landing page: one marketing page for both India and the UAE. The country
// split used to live here (two separate pages, /. and /uae); it now lives in registration instead
// — /login?apply=1 (no market param) opens with "Where is your business?" before anything else,
// so a seller tells us their country once, at signup, rather than picking a page first.
import india, { RATES as INDIA_RATES } from "@/app/landing/content/in";
import uae, { RATES as UAE_RATES } from "@/app/landing/content/ae";
import { faqLd, organizationLd, webPageLd } from "@/app/lib/seo";
import { LEGAL_ENTITY_INDIA, LEGAL_ENTITY_UAE, MAIN_SITE_URL } from "@/app/lib/seller-config";
import SiteHeader, { type Section } from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import { Reveal } from "./parts";
import { ldJson } from "@/app/lib/seo";
import { Cards, FaqSection, Heading, Hero, RateTiles, Steps } from "./sections";
import "./landing.css";
import type { RateRow } from "@/app/landing/content/types";

const PRIMARY = { label: "Register to sell", href: "/login?apply=1" };
const LOGIN = { label: "Log in", href: "/login" };

const SECTIONS: Section[] = [
  { id: "commission", label: "Commission" },
  { id: "countries", label: "India & UAE" },
  { id: "how", label: "How to register" },
  { id: "faq", label: "FAQ" },
];

// Two illustrative tiles for the hero's floating stack — the real, country-specific rate cards
// (every category, both markets) are shown lower down once a visitor reaches #commission.
const HERO_RATES: RateRow[] = [
  { key: "in", label: "India, from", short: "India", pct: Math.min(...INDIA_RATES.map((r) => r.pct)) },
  { key: "ae", label: "UAE, from", short: "UAE", pct: Math.min(...UAE_RATES.map((r) => r.pct)) },
];

const SUPPORT = [
  { title: "You set the price", desc: "In your own country's currency. NOTMADE never changes it." },
  { title: "One seller panel", desc: "Orders, stock, products, payouts and your agreement, all in one place on any device." },
  { title: "No password, ever", desc: "Log in with a one-time code sent to your email." },
  { title: "1-click Shopify integration", desc: "Coming soon: connect your Shopify store and sync products in one click." },
];

const STEPS = {
  title: "How to register.",
  sub: "Four steps, on any device. No password, ever.",
  items: [
    { title: "Tell us where you sell", desc: "India or the UAE. This sets your currency, your agreement and your payout details." },
    { title: "Verify your email", desc: "Enter your email and the one-time code (OTP) we send." },
    { title: "Sign the agreement", desc: "Add your business details, then sign online under your country's terms." },
    { title: "Add products and bank details", desc: "List products at your own price, and add your payout details." },
  ],
};

const FAQ = [
  { q: "Who can sell?", a: "Businesses based in India or the UAE. You tell us which when you register, and everything after — currency, agreement, payouts — follows from that." },
  { q: "What does it cost?", a: `India: ${INDIA_RATES.map((r) => `${r.label} ${r.pct}%`).join(", ")}. UAE: ${UAE_RATES.map((r) => `${r.label} ${r.pct}%`).join(", ")}. See the commission section above for the full breakdown.` },
  { q: "Who sets the price?", a: "You do, in your own country's currency, in your seller panel." },
  { q: "How am I paid?", a: "Settlement within 14 days, to your bank account — INR in India, AED in the UAE." },
  { q: "Who is the agreement with?", a: `${LEGAL_ENTITY_INDIA} for India, ${LEGAL_ENTITY_UAE} for the UAE. You read it in full in the panel before you sign.` },
];

export default function SellerLanding() {
  return (
    <div className="n">
      <a href="#main" className="n-skip">Skip to content</a>
      <SiteHeader sections={SECTIONS} login={LOGIN} primary={PRIMARY} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([
        organizationLd({ legalName: LEGAL_ENTITY_INDIA, url: MAIN_SITE_URL, country: "IN" }),
        webPageLd({ name: "Sell on NOTMADE | India and UAE", description: "One seller panel for India and the UAE. Tell us where you sell when you register — everything else follows.", path: "/", country: "IN" }),
        faqLd(FAQ),
      ]) }} />

      <Reveal>
        <Hero
          hero={{
            kicker: "For brands in India and the UAE",
            headline: ["One seller panel.", "Two countries."],
            sub: "List once, sell in India or the UAE. Tell us where when you register — your currency, agreement and payouts follow automatically.",
          }}
          rates={HERO_RATES}
          primary={PRIMARY}
          secondary={{ label: "See the commission", href: "#commission" }}
        />

        <section className="n-sec n-sec-soft" id="commission" aria-labelledby="commission-h">
          <div className="n-wrap">
            <Heading id="commission-h" eyebrow="Commission and payout" title="Commission." sub="Simple rates by category, by country." />
            <p className="n-rate-line nr">India</p>
            <RateTiles rates={INDIA_RATES} />
            <p className="n-rate-line nr" style={{ marginTop: 28 }}>UAE</p>
            <RateTiles rates={UAE_RATES} />
          </div>
        </section>

        <section className="n-sec" id="countries" aria-labelledby="countries-h">
          <div className="n-wrap">
            <Heading id="countries-h" eyebrow="One panel, either country" title="Built for both markets." sub="The same seller panel, set up for whichever country you sell in." />
            <Cards items={SUPPORT} />
          </div>
        </section>

        <Steps steps={STEPS} tutorial={india.tutorial} cta={PRIMARY} />
        <FaqSection items={FAQ} />

        <section className="n-final" id="start" aria-labelledby="start-h">
          <div className="n-wrap">
            <h2 id="start-h" className="n-h2 nr">Open your seller account.</h2>
            <p className="n-lead nr">Register with your email — we'll ask where you sell right after.</p>
            <div className="n-cta nr">
              <a href={PRIMARY.href} className="n-btn n-btn-red">{PRIMARY.label}</a>
              <a href={LOGIN.href} className="n-btn n-btn-ghost">{LOGIN.label}</a>
            </div>
          </div>
        </section>
      </Reveal>

      <a href={PRIMARY.href} className="n-btn n-btn-red n-sticky-cta">{PRIMARY.label}</a>
      <SiteFooter entity={`${LEGAL_ENTITY_INDIA} · ${LEGAL_ENTITY_UAE}`} login={LOGIN} primary={PRIMARY} links={[{ label: "How to register", href: "#how" }, { label: "Commission", href: "#commission" }]} />
    </div>
  );
}

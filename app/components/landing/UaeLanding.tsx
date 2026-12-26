import uae, { CHANNEL, COMMISSION_BY_BASE, CONCIERGE, FEE, PAYMENTS, REACH, WAITLIST } from "@/app/landing/content/ae";
import { faqLd, organizationLd, webPageLd } from "@/app/lib/seo";
import { uaePaymentOptions, type StorePaymentConfig } from "@/app/lib/landing-data";
import { AED } from "@/app/lib/currency";
import { LEGAL_ENTITY_UAE, UAE_SITE_URL } from "@/app/lib/seller-config";
import type { RateRow } from "@/app/landing/content/types";
import { FlagBand, HeroCountry } from "./HeroCountry";
import { Calculator, WaitlistForm } from "./parts";
import { Cards, FaqSection, FinalCta, Heading, Hero, Page, Points, Steps } from "./sections";

const SECTIONS = [
  { id: "commission", label: "Commission" },
  { id: "fee", label: "Registration fee" },
  { id: "reach", label: "Where you sell" },
  { id: "team", label: "Our team" },
  { id: "how", label: "How to register" },
  { id: "faq", label: "FAQ" },
];

export default function UaeLanding({ rates = uae.rates, abroadPct = COMMISSION_BY_BASE.abroad.pct, payments, signupOpen }: {
  rates?: RateRow[];
  /** The one rate for sellers based outside the UAE. */
  abroadPct?: number;
  payments: StorePaymentConfig | null; signupOpen: boolean;
}) {
  const primary = signupOpen ? uae.signup : { label: WAITLIST.cta, href: "#start" };
  const top = Math.max(...rates.map((r) => r.pct));
  const { options, moreComing } = uaePaymentOptions(payments);
  return (
    <Page content={uae} sections={SECTIONS} primary={primary} showCountrySwitch={false}
      footerLinks={[{ label: "How to register", href: "#how" }, { label: "Commission", href: "#commission" }]}
      ld={[
        organizationLd({ legalName: LEGAL_ENTITY_UAE, url: UAE_SITE_URL, country: "AE" }),
        webPageLd({ name: uae.meta.title, description: uae.meta.description, path: "/", country: "AE", anywhere: true }),
        faqLd(uae.faq),
      ]}>
      <Hero hero={uae.hero} rates={rates} primary={primary} secondary={{ label: "See what it costs", href: "#commission" }}>
        {signupOpen ? <HeroCountry signup={uae.signup.href} /> : undefined}
      </Hero>
      <FlagBand />

      <section className="n-sec" id="commission" aria-labelledby="commission-h">
        <div className="n-wrap">
          <Heading id="commission-h" title={uae.commission.title} sub={uae.commission.sub} />
          <div className="n-base">
            <div className="n-base-abroad nr">
              <h3>{COMMISSION_BY_BASE.abroad.title}</h3>
              <strong>{abroadPct}%</strong>
              <p>{COMMISSION_BY_BASE.abroad.note}</p>
            </div>
            <div className="n-base-uae nr">
              <h3>{COMMISSION_BY_BASE.uae.title}</h3>
              <strong>Up to {top}%</strong>
              <p>{COMMISSION_BY_BASE.uae.note}</p>
              <dl>{rates.map((r) => <div key={r.key}><dt>{r.label}</dt><dd>{r.pct}%</dd></div>)}</dl>
            </div>
          </div>
          <div className="n-money n-money-top">
            <Points items={uae.promises} />
            <Calculator currency={AED} defaultPrice={uae.commission.example} note="Before any VAT on commission and adjustments."
              rates={[{ label: "Outside the UAE", pct: abroadPct }, ...rates.map((r) => ({ label: r.short, pct: r.pct }))]} />
          </div>
        </div>
      </section>

      <section className="n-sec n-sec-dark" id="fee" aria-labelledby="fee-h">
        <div className="n-wrap n-fee">
          <div>
            <Heading id="fee-h" title={FEE.title} sub={FEE.sub} />
            <p className="n-fee-note nr">{FEE.note}</p>
          </div>
          <ul className="n-split nr">
            {FEE.parts.map((p) => <li key={p.label} style={{ flexGrow: p.usd }}><strong>USD {p.usd}</strong><span>{p.label}</span></li>)}
          </ul>
        </div>
      </section>

      <section className="n-sec n-sec-soft" id="reach" aria-labelledby="reach-h">
        <div className="n-wrap n-reach">
          <div>
            <Heading id="reach-h" title={REACH.title} sub={REACH.sub} />
          </div>
          <a href={REACH.appUrl} target="_blank" rel="noreferrer" className="n-reach-badge nr">
            <span>{REACH.appCta}</span>
            <strong>Google Play</strong>
          </a>
        </div>
      </section>

      <section className="n-sec" id="payments" aria-labelledby="payments-h">
        <div className="n-wrap">
          <Heading id="payments-h" title={options.length > 1 ? PAYMENTS.title : PAYMENTS.titleFew} />
          <ul className="n-pay n-pay-light">
            {options.map((o) => <li key={o.name} className="nr"><strong>{o.name}</strong><span>{o.note}</span></li>)}
            {moreComing && <li className="n-pay-more nr"><strong>{PAYMENTS.more}</strong></li>}
          </ul>
        </div>
      </section>

      <section className="n-sec n-sec-soft" id="channel" aria-labelledby="channel-h">
        <div className="n-wrap">
          <Heading id="channel-h" title={CHANNEL.title} sub={CHANNEL.sub} />
          <Cards items={CHANNEL.items} />
        </div>
      </section>

      <section className="n-sec" id="team" aria-labelledby="team-h">
        <div className="n-wrap">
          <Heading id="team-h" title={CONCIERGE.title} sub={CONCIERGE.sub} />
          <ul className="n-chips nr">{CONCIERGE.channels.map((c) => <li key={c}>{c}</li>)}</ul>
          <Cards items={CONCIERGE.items} />
        </div>
      </section>

      <Steps steps={uae.steps} cta={primary} />
      <FaqSection items={uae.faq} />
      <FinalCta final={signupOpen ? uae.final : WAITLIST.final}>
        {signupOpen
          ? <a href={uae.signup.href} className="n-btn n-btn-red">{uae.signup.label}</a>
          : <WaitlistForm label={WAITLIST.label} done={WAITLIST.done} market={WAITLIST.market}
              note={<>{WAITLIST.note} Questions? <a href={`mailto:${WAITLIST.contact}`}>{WAITLIST.contact}</a></>} />}
        <a href={uae.login.href} className="n-btn n-btn-ghost">{signupOpen ? uae.login.label : "Already a seller? Log in"}</a>
      </FinalCta>
    </Page>
  );
}

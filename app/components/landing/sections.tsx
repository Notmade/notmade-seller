// Page sections shared by the landing pages. Copy always arrives as props.
import type { Cta, HeroBadge, Item, PageContent, RateRow } from "@/app/landing/content/types";
import type { Section } from "./SiteHeader";
import SiteHeader from "./SiteHeader";
import CountrySwitch, { COUNTRIES } from "./CountrySwitch";
import SiteFooter from "./SiteFooter";
import { Faq, Reveal, Tilt, TutorialVideo } from "./parts";
import { flipCss, flipScript } from "./flip";
import { ldJson } from "@/app/lib/seo";
import "./landing.css";

export function Page({ content, sections, footerLinks, primary, ld, children, showCountrySwitch = true }: {
  content: PageContent; sections: Section[]; footerLinks: Cta[]; primary: Cta; ld: unknown[]; children: React.ReactNode;
  /** Off for a page scoped to one country only (e.g. the UAE domain) — no "sell in X instead" link out of it. */
  showCountrySwitch?: boolean;
}) {
  return (
    <div className="n" data-mode={content.code}>
      <style dangerouslySetInnerHTML={{ __html: flipCss(content.code) }} />
      <script dangerouslySetInnerHTML={{ __html: flipScript }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
      <a href="#main" className="n-skip">Skip to content</a>
      {showCountrySwitch && <div className="n-top"><CountrySwitch value={content.code} /></div>}
      <SiteHeader code={content.code} sections={sections} login={content.login} primary={primary} />
      <Reveal>{children}</Reveal>
      <a href={primary.href} className="n-btn n-btn-red n-sticky-cta">{primary.label}</a>
      <SiteFooter code={content.code} entity={content.legalFooter} login={content.login} primary={primary} links={footerLinks} />
    </div>
  );
}

export function Hero({ code, hero, rates, primary, secondary, children }: {
  /** Left out on a page that is about neither country in particular — no India/UAE line shows. */
  code?: PageContent["code"]; hero: PageContent["hero"]; rates: RateRow[]; primary: Cta; secondary: Cta;
  /** Takes the place of the rate cards beside the headline. */
  children?: React.ReactNode;
}) {
  return (
    <section className="n-hero" id="top">
      <div className="n-wrap n-hero-grid">
        <div>
          {hero.kicker && <p className="n-kicker nh">{hero.kicker}</p>}
          <h1 className="n-h1 nh">
            {hero.headline.map((line, i) => <span key={line} className={i === hero.headline.length - 1 ? "red" : ""}>{line}</span>)}
          </h1>
          <p className="n-lead nh">{hero.sub}</p>
          <div className="n-cta nh">
            <a href={primary.href} className="n-btn n-btn-red">{primary.label}</a>
            <a href={secondary.href} className="n-btn n-btn-ghost">{secondary.label}</a>
          </div>
          <HeroBadges items={hero.badges} />
          {code && (
            <p className="n-hero-market nh">
              {COUNTRIES.map((c) => (
                c.code === code
                  ? <span key={c.code} aria-current="true">Selling in {c.name}</span>
                  : <a key={c.code} href={c.href}>Sell in {c.name} instead →</a>
              ))}
            </p>
          )}
        </div>
        {children ?? <RateStack rates={rates} />}
      </div>
    </section>
  );
}

/** The three facts a seller decides on fastest: how quick delivery is, where shoppers buy, and what's coming next. */
function HeroBadges({ items }: { items: HeroBadge[] }) {
  return (
    <ul className="n-hero-badges nh">
      {items.map((b) => {
        const inner = (
          <>
            <BadgeIcon icon={b.icon} />
            <span><strong>{b.title}</strong><small>{b.sub}</small></span>
          </>
        );
        const cls = `n-hero-badge${b.soon ? " n-hero-badge-soon" : ""}`;
        return (
          <li key={b.title}>
            {b.href
              ? <a href={b.href} target="_blank" rel="noreferrer" className={cls}>{inner}</a>
              : <span className={cls}>{inner}</span>}
          </li>
        );
      })}
    </ul>
  );
}

function BadgeIcon({ icon }: { icon: HeroBadge["icon"] }) {
  if (icon === "delivery") {
    return (
      <span className="n-badge-icon n-badge-icon-delivery" aria-hidden>
        <svg viewBox="0 0 28 28" width="22" height="22"><path d="M3 8h13v9H3z" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M16 11h5l4 4v2h-9z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="8" cy="19.5" r="2.1" fill="currentColor" /><circle cx="20" cy="19.5" r="2.1" fill="currentColor" /></svg>
        <i />
      </span>
    );
  }
  if (icon === "shopify") {
    return (
      <span className="n-badge-icon" aria-hidden>
        <svg viewBox="0 0 24 24" width="20" height="20"><path d="M7 3h10l2 4-2 14H7L5 7z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M9 7c0-2.2 1.3-4 3-4s3 1.8 3 4" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
      </span>
    );
  }
  return (
    <span className="n-badge-icon" aria-hidden>
      <svg viewBox="0 0 24 24" width="20" height="20"><path d="M5 3.5v17l15-8.5z" fill="currentColor" /></svg>
    </span>
  );
}

/** The commission lines as a floating stack of cards: real rates, drawn with CSS 3D only. */
function RateStack({ rates }: { rates: RateRow[] }) {
  return (
    <Tilt>
      <ul className="n-stack" aria-label="Commission by category" style={{ "--n": rates.length } as React.CSSProperties}>
        {rates.map((r, i) => (
          <li key={r.key} className="n-stack-card" style={{ "--i": i } as React.CSSProperties}>
            <strong>{r.pct}%</strong><span>{r.label}</span>
          </li>
        ))}
      </ul>
    </Tilt>
  );
}

/** The commission card, one tile per line, in the order the country file gives. */
export function RateTiles({ rates }: { rates: RateRow[] }) {
  return (
    <ul className="n-tiles">
      {rates.map((r, i) => (
        <li key={r.key} className="n-tile nr" style={{ "--d": `${i * 60}ms` } as React.CSSProperties}>
          <strong>{r.pct}%</strong><span>{r.label}</span>
        </li>
      ))}
    </ul>
  );
}

export function Heading({ id, eyebrow, title, sub }: { id: string; eyebrow?: string; title: string; sub?: string }) {
  return (
    <>
      {eyebrow && <p className="n-eyebrow nr">{eyebrow}</p>}
      <h2 id={id} className="n-h2 nr">{title}</h2>
      {sub && <p className="n-sub nr">{sub}</p>}
    </>
  );
}

export function Cards({ items }: { items: Item[] }) {
  return (
    <ul className="n-cards">
      {items.map((c, i) => (
        <li key={c.title} className="n-card nr" style={{ "--d": `${Math.min(i, 4) * 50}ms` } as React.CSSProperties}>
          <h3>{c.title}</h3><p>{c.desc}</p>
        </li>
      ))}
    </ul>
  );
}

export function Points({ items }: { items: Item[] }) {
  return (
    <ul className="n-points">
      {items.map((pt) => <li key={pt.title} className="nr"><h3>{pt.title}</h3><p>{pt.desc}</p></li>)}
    </ul>
  );
}

export function Steps({ steps, tutorial, cta }: { steps: PageContent["steps"]; tutorial?: PageContent["tutorial"]; cta: Cta }) {
  return (
    <section className="n-sec n-sec-soft" id="how" aria-labelledby="how-h">
      <div className="n-wrap">
        <Heading id="how-h" eyebrow="Get started" title={steps.title} sub={steps.sub} />
        <ol className="n-steps">
          {steps.items.map((s, i) => (
            <li key={s.title} className="n-step nr" style={{ "--d": `${Math.min(i, 4) * 50}ms` } as React.CSSProperties}>
              <span className="n-step-n" aria-hidden>{i + 1}</span>
              <div><h3>{s.title}</h3><p>{s.desc}</p></div>
            </li>
          ))}
        </ol>
        {tutorial && <TutorialVideo video={tutorial} />}
        <div className="n-cta nr"><a href={cta.href} className="n-btn n-btn-red">{cta.label}</a></div>
      </div>
    </section>
  );
}

export function FaqSection({ items }: { items: PageContent["faq"] }) {
  return (
    <section className="n-sec" id="faq" aria-labelledby="faq-h">
      <div className="n-wrap n-faq-grid">
        <div>
          <p className="n-eyebrow nr">FAQ</p>
          <h2 id="faq-h" className="n-h2 nr">Questions, answered.</h2>
        </div>
        <div className="nr"><Faq items={items} /></div>
      </div>
    </section>
  );
}

export function FinalCta({ code, final, children }: { code?: PageContent["code"]; final: PageContent["final"]; children: React.ReactNode }) {
  return (
    <section className="n-final" id="start" aria-labelledby="start-h">
      <div className="n-wrap">
        <h2 id="start-h" className="n-h2 nr">{final.title}</h2>
        <p className="n-lead nr">{final.sub}</p>
        <div className="n-cta nr">{children}</div>
        {code && <div className="n-switch-row nr"><CountrySwitch value={code} /></div>}
      </div>
    </section>
  );
}

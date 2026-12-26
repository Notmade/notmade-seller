import { existsSync, readFileSync } from "node:fs";
import { COUNTRIES } from "@/app/lib/countries";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import IndiaLanding from "@/app/components/landing/IndiaLanding";
import UaeLanding from "@/app/components/landing/UaeLanding";
import india from "@/app/landing/content/in";
import uae from "@/app/landing/content/ae";
import { DEFAULT_MODE, selectMode } from "@/app/landing/content";
import { flipScript } from "@/app/components/landing/flip";
import { uaePaymentOptions, withLiveStandardRate, withLiveWhoShipsRates, type StorePaymentConfig } from "@/app/lib/landing-data";
import { COMMISSION_STATEMENT_INDIA } from "@/app/lib/seller-config";

const LIVE_CONFIG: StorePaymentConfig = {
  payment_methods: [
    { id: "tabby", type: "online", provider: "tabby", label: "Pay later with Tabby", enabled: true, preview: false },
    { id: "cod", type: "cod", provider: null, label: "Cash on delivery" },
  ],
  payments: { online: { enabled: true, provider: "tabby" }, cod: { enabled: true } },
};
const uaeHtml = (payments: StorePaymentConfig | null = LIVE_CONFIG, signupOpen = true) =>
  renderToStaticMarkup(<UaeLanding payments={payments} signupOpen={signupOpen} />);
const indiaHtml = () => renderToStaticMarkup(<IndiaLanding />);

const text = (html: string) => html.replace(/&#x27;/g, "'");
/** The page without the neutral switcher, which is the only place the other country may appear. */
// Two switcher-ish spots name the other country: CountrySwitch's own <nav>, and the one-line
// "Selling in X / Sell in Y instead" under the hero headline (same idea, different markup).
const withoutSwitcher = (html: string) =>
  html.replace(/<nav class="n-switch"[\s\S]*?<\/nav>/g, "").replace(/<p class="n-hero-market[\s\S]*?<\/p>/g, "");
/** The India page's dropshipper section: it deliberately names the UAE and its own 27% rate,
 *  so the "no other country" and "only configured rates" purity checks exclude it on purpose. */
const withoutDropship = (html: string) => html.replace(/<section[^>]*id="dropship"[\s\S]*?<\/section>/g, "");

describe("landing selection by country", () => {
  it("prefers ?market=, then the cookie, then India", () => {
    expect(selectMode("ae", "in")).toBe("ae");
    expect(selectMode("in", "ae")).toBe("in");
    expect(selectMode(undefined, "ae")).toBe("ae");
    expect(selectMode(undefined, undefined)).toBe(DEFAULT_MODE);
    expect(DEFAULT_MODE).toBe("in");
  });

  it("ignores unknown or repeated values", () => {
    expect(selectMode("global", undefined)).toBe("in");
    expect(selectMode("global", "ae")).toBe("ae");
    expect(selectMode(["ae", "in"], undefined)).toBe("in");
    expect(selectMode(undefined, "xx")).toBe("in");
  });

  it("India links out to the UAE page with flags; the UAE page names no other country", () => {
    const indiaNav = indiaHtml().match(/<nav class="n-switch"[\s\S]*?<\/nav>/)![0];
    expect(indiaNav).toMatch(/India/);
    expect(indiaNav).toMatch(/UAE/);
    expect((indiaNav.match(/<svg/g) ?? []).length).toBe(2);
    expect(indiaHtml()).toContain('aria-current="true"');
    expect(indiaHtml()).toContain('href="/uae" data-flip-link');
    // The UAE page is UAE-only: no switcher, no "sell in India instead" link anywhere on it.
    expect(uaeHtml()).not.toContain('<nav class="n-switch"');
    expect(uaeHtml()).not.toContain('href="/?market=in"');
  });

  it("flips with CSS and turns it off for reduced motion and low-end devices", () => {
    const html = indiaHtml();
    expect(html).toContain("@view-transition");
    expect(html).toMatch(/prefers-reduced-motion: no-preference[\s\S]*@view-transition/);
    expect(html).toContain("rotateY(");
    expect(flipScript).toContain("n-lite");
    expect(flipScript).toContain("skipTransition");
    expect(html).not.toMatch(/three|webgl|<canvas/i);
  });

  it("each page has its own SEO copy and structured data", () => {
    expect(india.meta.title).not.toBe(uae.meta.title);
    expect(india.meta.description).not.toBe(uae.meta.description);
    expect(indiaHtml()).toContain("House of Notmade Studio Private Limited");
    const ld = (html: string) => JSON.parse(html.match(/application\/ld\+json">([\s\S]*?)<\/script>/)![1].replace(/\\u003c/g, "<"));
    expect(ld(indiaHtml())[0].areaServed.name).toBe("India");
    expect(ld(uaeHtml())[0].areaServed.name).toBe("United Arab Emirates");
    expect(ld(uaeHtml())[0].legalName).toBe("HOUSE OF NOTMADE STUDIO FZE LLC");
    expect(ld(indiaHtml()).map((x: { "@type": string }) => x["@type"])).toEqual(["Organization", "WebPage", "FAQPage"]);
  });

  it("server-only page selection keeps both countries out of one client bundle", () => {
    const parts = readFileSync("app/components/landing/parts.tsx", "utf8") + readFileSync("app/components/landing/SiteHeader.tsx", "utf8");
    expect(parts).not.toMatch(/landing\/content\/(in|ae)"/);
  });
});

describe("India page", () => {
  const page = text(indiaHtml());

  it("states the commission and terms word for word", () => {
    for (const line of ["Handmade products", "15%", "Fashion and all other categories", "17%", "Shipping is taken care of by NOTMADE.",
      "Settlement within 14 days.", "GST on commission and TDS apply as per law."]) expect(page).toContain(line);
    expect(COMMISSION_STATEMENT_INDIA).toBe("Handmade products 15%. Fashion and all other categories 17%. GST on commission and TDS apply as per law.");
    expect(india.faq.find((f) => f.q === "What does it cost?")?.a).toContain("GST on commission and TDS apply as per law.");
  });

  it("has the legal footer word for word", () => {
    expect(page).toContain('<p class="n-foot-copy">House of Notmade Studio Private Limited, CIN U62099UW2026PTC256850</p>');
  });

  it("names nothing from the other country outside the switcher, except the dropship section", () => {
    expect(withoutDropship(withoutSwitcher(page))).not.toMatch(/\bUAE\b|\bAED\b|\bVAT\b|\bTRN\b|Dubai|Emirat|dirham|Tabby|Tamara|FZE|Ajman/i);
    expect(JSON.stringify(india)).not.toMatch(/\bUAE\b|\bAED\b|Tabby|FZE/);
  });

  it("only quotes the configured rates outside the dropship section", () => {
    expect(new Set(withoutDropship(withoutSwitcher(page)).match(/\d+%/g))).toEqual(new Set(["15%", "17%"]));
    expect(withoutDropship(page)).not.toMatch(/seller ships|rate card|electronics|\bflat\b/i);
  });

  it("has four registration steps and the register button", () => {
    expect(india.steps.items.map((s) => s.title)).toEqual(["Choose your country", "Verify your email", "Sign the agreement", "Add products and bank details"]);
    expect(page.match(/class="n-step nr"/g)).toHaveLength(4);
    expect(page.split('id="how"')[1]).toContain('href="/login?market=in&amp;apply=1"');
  });

  it("uses the backend's general rate for the standard line only", () => {
    const html = renderToStaticMarkup(<IndiaLanding rates={withLiveStandardRate(india.rates, 16)} />);
    expect(html).toContain("16%");
    expect(html).toContain("15%");
    expect(html).not.toContain("17%");
  });
});

describe("UAE page", () => {
  const page = text(uaeHtml());

  it("states the commission and terms word for word", () => {
    for (const line of ["Mobile phones and laptops", "12%", "Handmade products", "14%", "Apparel and all other categories", "17%", "Settlement within 14 days."]) expect(page).toContain(line);
  });

  it("has the legal footer word for word", () => {
    expect(page).toContain('<p class="n-foot-copy">HOUSE OF NOTMADE STUDIO FZE LLC</p>');
  });

  it("speaks to sellers from any country, and quotes no India store term", () => {
    expect(page).toContain("anywhere in the world");
    expect(page).not.toMatch(/\bINR\b|₹|rupee|Private Limited|Delhi|\bGST|Aadhaar|\bPAN\b|\+91|\bCIN\b|for UAE brands/i);
    expect(JSON.stringify(uae)).not.toMatch(/India|\bINR\b|\bGST\b/);
  });

  it("lets a seller pick any country, with its flag, before anything else", () => {
    for (const c of ["/flags/in.svg", "/flags/ae.svg", "/flags/zw.svg", "Pakistan", "Brazil", "United Arab Emirates"]) expect(page).toContain(c);
    expect(COUNTRIES.length).toBeGreaterThan(235);
    for (const c of COUNTRIES) expect(existsSync(`public/flags/${c.code.toLowerCase()}.svg`), c.code).toBe(true);
  });

  it("states both commissions by where the seller is registered", () => {
    const section = page.split('id="commission"')[1].split("</section>")[0];
    expect(section).toMatch(/outside the UAE<\/h3><strong>25%/);
    expect(section).toMatch(/in the UAE<\/h3><strong>Up to 17%/);
  });

  it("quotes the 25% with what it covers, and leaves the courier rate to registration", () => {
    expect(page).toMatch(/25%<\/strong><p>On every category, when you take care of shipping and customs/);
    expect(page).not.toContain("35%");
    expect(page).toContain("Sellers registered in the UAE pay no registration fee.");
    expect(page).not.toMatch(/refund(ed|able)/i);
  });

  it("positions the USD 35 registration fee and the USD 20 that goes into ads", () => {
    const section = page.split('id="fee"')[1].split("</section>")[0];
    expect(section.replace(/\u00a0/g, " ")).toContain("USD 35 to register. USD 20 of it goes into your ads.");
    expect(section).toMatch(/USD 20<\/strong><span>Ads for your products[\s\S]*USD 15<\/strong>/);
  });

  it("has four registration steps", () => {
    expect(uae.steps.items.map((s) => s.title)).toEqual(["Choose your country", "Verify your email", "Add your documents", "Sign and start listing"]);
    expect(page.match(/class="n-step nr"/g)).toHaveLength(4);
  });

  it("uses the backend's general rate for the standard line only", () => {
    const html = renderToStaticMarkup(<UaeLanding rates={withLiveStandardRate(uae.rates, 18)} payments={LIVE_CONFIG} signupOpen />);
    expect(html).toContain("18%");
    expect(html).toContain("12%");
    expect(html).toContain("14%");
  });

  it("offers an email form and a contact, never sign-up, while closed", () => {
    const html = text(uaeHtml(LIVE_CONFIG, false));
    expect(html).toContain("Registrations opening soon");
    expect(html).toContain('type="email"');
    expect(html).toContain("mailto:care@notmade.in");
    expect(html).not.toMatch(/apply=1|Register to sell|Open your UAE seller account/);
    expect(html.split('id="how"')[1]).toContain('href="#start"');
  });

  it("offers sign-up once it is open", () => {
    const html = uaeHtml(LIVE_CONFIG, true);
    expect(html).toContain("/login?market=ae&amp;apply=1");
    expect(html).not.toContain("Registrations opening soon");
  });
});

describe("UAE payment options", () => {
  const names = (c: StorePaymentConfig | null) => uaePaymentOptions(c).options.map((o) => o.name);
  const FORBIDDEN = /tamara|apple\s*pay|\bcards?\b(?!-)/i;
  /** The words a shopper reads, without class names or scripts. */
  const copy = (html: string) => withoutSwitcher(html).replace(/<(script|style)[\s\S]*?<\/\1>/g, "").replace(/<[^>]+>/g, " ");

  it("lists exactly what the live config enables, in its words", () => {
    expect(names(LIVE_CONFIG)).toEqual(["Tabby", "Cash on delivery"]);
    const page = copy(uaeHtml());
    expect(page).toContain("We offer multiple payment options to your customers");
    expect(page).toContain("More payment options coming soon");
    expect(page).not.toMatch(FORBIDDEN);
  });

  it("names nothing when the config cannot be read", () => {
    expect(names(null)).toEqual([]);
    expect(names({})).toEqual([]);
    const page = copy(uaeHtml({ payment_methods: [], payments: null }));
    expect(page).toContain("More payment options coming soon");
    expect(page).not.toContain("We offer multiple payment options");
    expect(page).not.toMatch(/tabby|cash on delivery/i);
    expect(page).not.toMatch(FORBIDDEN);
  });

  it("drops Tabby when it is off, in preview, or online payments are off", () => {
    const tabby = LIVE_CONFIG.payment_methods![0];
    const cod = LIVE_CONFIG.payment_methods![1];
    const on = LIVE_CONFIG.payments;
    expect(names({ payment_methods: [{ ...tabby, enabled: false }, cod], payments: on })).toEqual(["Cash on delivery"]);
    expect(names({ payment_methods: [{ ...tabby, enabled: undefined }], payments: on })).toEqual([]);
    expect(names({ payment_methods: [{ ...tabby, preview: true }], payments: on })).toEqual([]);
    expect(names({ payment_methods: [tabby], payments: { online: { enabled: false } } })).toEqual([]);
  });

  it("drops cash on delivery when it is off", () => {
    expect(names({ ...LIVE_CONFIG, payments: { ...LIVE_CONFIG.payments, cod: { enabled: false } } })).toEqual(["Tabby"]);
  });

  it("names another method only when the config enables it", () => {
    const tamara = { id: "tamara", type: "online", provider: "tamara" };
    expect(names({ ...LIVE_CONFIG, payment_methods: [...LIVE_CONFIG.payment_methods!, tamara] })).not.toContain("Tamara");
    expect(names({ ...LIVE_CONFIG, payment_methods: [...LIVE_CONFIG.payment_methods!, { ...tamara, enabled: true }] })).toContain("Tamara");
  });

  it("never writes a payment method into the country file", () => {
    expect(JSON.stringify(uae)).not.toMatch(/tabby|tamara|apple pay|\bcards?\b/i);
    expect(readFileSync("app/landing/content/ae.ts", "utf8")).not.toMatch(/tabby|tamara|apple pay/i);
  });
});

describe("rates", () => {
  it("shows both phones and laptops rates on /uae, and nothing new for India", () => {
    const html = renderToStaticMarkup(<UaeLanding payments={LIVE_CONFIG} signupOpen />);
    expect(html).toContain("<dt>Mobile phones and laptops, you ship</dt><dd>12%</dd>");
    expect(html).toContain("<dt>Mobile phones and laptops, Notmade ships</dt><dd>13.5%</dd>");
    expect(renderToStaticMarkup(<IndiaLanding />)).not.toContain("13.5%");
  });

  it("prices both phones lines from the live card, and keeps the page's lines without one", () => {
    const card = { groups: [{ key: "phones_laptops", label: "x", shipping_included: false, rates: [{ fulfilment_mode: "seller_ships" as const, pct: 11 }, { fulfilment_mode: "notmade_ships" as const, pct: 12.5 }] }] };
    expect(withLiveWhoShipsRates(uae.rates, card).map((r) => r.pct)).toEqual([11, 12.5, 14, 17]);
    expect(withLiveWhoShipsRates(uae.rates, null)).toEqual(uae.rates);
    expect(withLiveWhoShipsRates(uae.rates, { groups: [{ ...card.groups[0], rates: [{ fulfilment_mode: null, pct: 12 }] }] })).toEqual(uae.rates);
  });

  it("are the published ones", () => {
    expect(india.rates.map((r) => r.pct)).toEqual([15, 17]);
    expect(uae.rates.map((r) => r.pct)).toEqual([12, 13.5, 14, 17]);
  });

  it("ignore a bad live value", () => {
    for (const bad of [null, undefined, 0, 150, Number.NaN]) expect(withLiveStandardRate(india.rates, bad)).toBe(india.rates);
  });
});

describe("no fake proof", () => {
  it("has no stats or testimonials", () => {
    for (const html of [indiaHtml(), uaeHtml()]) expect(html).not.toMatch(/testimonial|\d[\d,]*\+?\s+(sellers|brands)|trusted by|\bstars?\b|rated /i);
  });
});

// The seller page: sellers from any country, selling across the UAE. Every rate, line of copy and company detail, and
// the UAE store facts the rest of the site quotes. Edit here and every page follows.
// Payment methods are never written here: they come live from /app/config (app/lib/landing-data.ts).
import { AED } from "@/app/lib/currency";
import { OVERSEAS_COMMISSION_PCT, REGISTRATION_FEE } from "@/app/lib/open-terms";
import type { Entity, HeroBadge, Item, PageContent, RateRow } from "./types";

/** The customer-facing app, same listing for shoppers in both countries. */
export const APP_URL = "https://play.google.com/store/apps/details?id=com.notmade.app";

export const STORE_URL = "https://notmade.ae";
export const SUPPORT_EMAIL = "care@notmade.in";
const host = STORE_URL.replace(/^https?:\/\//, "");

export const SETTLEMENT_DAYS = 14;

export const LEGAL_ENTITY = "HOUSE OF NOTMADE STUDIO FZE LLC";

/** The site shows the legal name only. The licence and address are in the agreement, which comes from the backend. */
export const ENTITY: Entity = {
  name: LEGAL_ENTITY,
  phone: "+971 55 759 0282",
  law: "Laws of the UAE as applied in Ajman, with the courts of Ajman",
  store: STORE_URL,
};

export const RATES: RateRow[] = [
  { key: "electronics", label: "Mobile phones and laptops, you ship", short: "Phones, you ship", pct: 12, mode: "seller_ships" },
  { key: "electronics-notmade", label: "Mobile phones and laptops, Notmade ships", short: "Phones, Notmade ships", pct: 13.5, mode: "notmade_ships" },
  { key: "handmade", label: "Handmade products", short: "Handmade", pct: 14 },
  { key: "standard", label: "Apparel and all other categories", short: "Apparel and all other", pct: 17 },
];

export const SETTLEMENT_LINE = `Settlement within ${SETTLEMENT_DAYS} days.`;

export const PAYMENTS = {
  title: "We offer multiple payment options to your customers",
  /** Shown instead of the title until two methods are live, so the page never overclaims. */
  titleFew: "Payment options for your customers",
  more: "More payment options coming soon",
};

export const CONCIERGE = {
  title: "Our team helps shoppers buy.",
  sub: "Not every sale starts at a checkout. When a shopper needs a hand, our team steps in.",
  channels: ["Instagram", "WhatsApp", "Other channels"],
  items: [
    { title: "Answer questions", desc: "Shoppers message us about your products and get a reply from a person." },
    { title: "Help them order", desc: "Our team helps shoppers place the order with the right variant and address." },
    { title: "Help them pay", desc: "We guide shoppers through the secure payment option that suits them." },
  ] satisfies Item[],
};

export const REACH = {
  title: "List once. Sell on the site and in the app.",
  sub: `Your products go on ${host} and in the Notmade shopping app from one listing, with one set of orders.`,
  appUrl: APP_URL,
  appCta: "Download the Notmade app",
};

export const CHANNEL = {
  title: "Run your UAE sales from where you are.",
  sub: "Keep your own store and your own market. Notmade gives you the UAE on top.",
  items: [
    { title: "Your prices, in AED", desc: "You set every price. Notmade never changes it." },
    { title: "Your brand on the page", desc: `Shoppers see your products under your brand name on ${host}.` },
    { title: "One seller panel", desc: "Orders, stock, products and payouts in one place, on any device." },
    { title: "Shopify connection", desc: "Coming soon: connect your Shopify store and sync your products." },
  ] satisfies Item[],
};

/** Commission by where the seller is based. The UAE rates by category are RATES. */
export const COMMISSION_BY_BASE = {
  uae: { title: "Registered in the UAE", note: "By category" },
  abroad: { title: "Registered outside the UAE", note: "On every category, when you take care of shipping and customs. You choose how your goods reach the UAE when you register.", pct: OVERSEAS_COMMISSION_PCT },
};

export const FEE = {
  // No-break spaces keep each amount on one line
  title: `USD\u00a0${REGISTRATION_FEE.usd} to register. USD\u00a0${REGISTRATION_FEE.adsUsd} of it goes into your ads.`,
  sub: "Your registration pays for your first promotion. We spend that part on ads that put your products in front of UAE shoppers.",
  parts: [
    { usd: REGISTRATION_FEE.adsUsd, label: "Ads for your products" },
    { usd: REGISTRATION_FEE.usd - REGISTRATION_FEE.adsUsd, label: "Your registration" },
  ],
  note: "Paid once. Our team contacts you to collect it, and you can finish registering without waiting. Sellers registered in the UAE pay no registration fee.",
};

const uae: PageContent = {
  code: "ae",
  label: "UAE",
  meta: {
    title: "Sell Across the UAE with Notmade | Sellers From Any Country",
    description: `Start selling across the UAE from anywhere in the world. Register with your own country's business papers, list at your own prices and get paid to your bank.`,
  },
  hero: {
    kicker: "",
    headline: ["Sell across", "the UAE", "with Notmade."],
    sub: "Start selling in the UAE from anywhere in the world. Register with your own country's business papers, set your own prices and get paid to your own bank account.",
    badges: [
      { icon: "delivery", title: "Orders from all seven emirates", sub: `On ${host}` },
      { icon: "app", title: "Shoppers buy in the Notmade app", sub: "Play Store", href: APP_URL },
    ] satisfies HeroBadge[],
  },
  rates: RATES,
  commission: { title: "What you pay on a sale.", sub: "Commission comes out of delivered orders only. The rate depends on where your business is registered.", example: 1000 },
  promises: [
    { title: SETTLEMENT_LINE, desc: "Settled in AED by bank transfer, to a UAE IBAN or to your bank account in your own country." },
    { title: "One clear agreement", desc: `Your seller agreement is with ${LEGAL_ENTITY}. You read it in full in the panel, then sign it with a code sent to your email.` },
  ],
  steps: {
    title: "How to register.",
    sub: "Four steps, on any device, without a password.",
    items: [
      { title: "Choose your country", desc: "Pick where your business is registered from the full list." },
      { title: "Verify your email", desc: "Enter the one-time code we send you." },
      { title: "Add your documents", desc: "Upload the registration papers used in your country, and an ID." },
      { title: "Sign and start listing", desc: "Sign the agreement online, then add products at your own prices." },
    ],
  },
  tutorial: {
    title: "How to sell on Notmade",
    src: "/video/notmade-seller-tutorial-uae.mp4",
    poster: "/video/poster-uae.jpg",
    captions: "/video/notmade-seller-tutorial-uae.vtt",
    captionsLang: "en",
    duration: 79,
    chapters: [
      { title: "Welcome", start: 0 },
      { title: "Register", start: 7 },
      { title: "Business details", start: 17 },
      { title: "Rates and agreement", start: 27 },
      { title: "List products", start: 39 },
      { title: "Manage orders", start: 51 },
      { title: "Get paid", start: 62 },
      { title: "Register now", start: 71 },
    ],
  },
  faq: [
    { q: "Who can sell?", a: "Businesses and individual sellers from any country on the list. Businesses in the UAE need a valid trade licence." },
    { q: "What documents do I need?", a: "The registration papers your country issues, such as a certificate of incorporation, business licence or tax registration, and a passport or national ID. You see the exact list for your country when you register." },
    { q: "What does it cost?", a: `Businesses registered in the UAE pay no registration fee, and a commission by category on delivered orders. Sellers from any other country pay USD ${REGISTRATION_FEE.usd} once to register, then ${OVERSEAS_COMMISSION_PCT}% on delivered orders when they take care of shipping and customs. Your rate is written in your agreement before you sign.` },
    { q: `What happens to the USD ${REGISTRATION_FEE.usd}?`, a: `USD ${REGISTRATION_FEE.adsUsd} is spent on ads for your products. The rest covers your registration. Our team contacts you to collect it.` },
    { q: "How do my products reach the UAE?", a: "You choose when you register. Take care of shipping and customs yourself, or have Notmade arrange the courier. The commission for each is shown there, and your choice is written in your agreement." },
    { q: "Who sets the price?", a: `You do, in ${AED}, in your seller panel.` },
    { q: "How am I paid?", a: `${SETTLEMENT_LINE} Payouts are in AED by bank transfer, to a UAE IBAN or to your account abroad by SWIFT.` },
    { q: "Who is the agreement with?", a: `${LEGAL_ENTITY}, under UAE terms. You can read it in full before you sign.` },
  ],
  final: { title: "Start selling across the UAE.", sub: "Choose your country, register with your email and finish in your seller panel." },
  signup: { label: "Register to sell", href: "/login?market=ae&apply=1" },
  login: { label: "Log in", href: "/login?market=ae" },
  legalFooter: LEGAL_ENTITY,
};

export const WAITLIST = {
  /** The sign-up button while registration is closed. It only scrolls to the email form. */
  cta: "Registrations opening soon",
  label: "Notify me",
  note: "Seller registration is opening soon. This adds your email to the seller waitlist; it is not an application.",
  done: "You're on the seller waitlist. We will email you when registration opens.",
  market: "ae",
  contact: SUPPORT_EMAIL,
  final: { title: "Registrations opening soon.", sub: "Leave your email and we will tell you when seller registration opens." },
} as const;

export default uae;

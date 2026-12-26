import type { Metadata } from "next";
import UaeLanding from "./components/landing/UaeLanding";
import uae from "./landing/content/ae";
import {
  loadPublicRates,
  loadUaePaymentConfig,
  withLiveStandardRate,
  withLiveWhoShipsRates,
} from "./lib/landing-data";
import { signupCountries } from "./lib/signup-countries";
import { uaeMetadata } from "./uae/metadata";

// One page on both domains (seller.notmade.in and seller.notmade.ae): sellers from any country, selling across the UAE.
// The India-specific landing page is retired. India's legal/info pages (seller-agreement,
// fees-and-payouts, how-it-works) are untouched; this is the marketing landing page only.
export const dynamic = "force-dynamic";

export const metadata: Metadata = uaeMetadata;

export default async function Home() {
  const [live, payments] = await Promise.all([loadPublicRates(), loadUaePaymentConfig()]);
  const rates = withLiveWhoShipsRates(withLiveStandardRate(uae.rates, live?.uae_local_pct), live?.uae_rate_card);
  return <UaeLanding rates={rates} abroadPct={live?.overseas_pct ?? undefined} payments={payments} signupOpen={signupCountries().includes("AE")} />;
}

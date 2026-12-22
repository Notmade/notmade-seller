import type { Metadata } from "next";
import { headers } from "next/headers";
import IndiaLanding from "./components/landing/IndiaLanding";
import UaeLanding from "./components/landing/UaeLanding";
import india from "./landing/content/in";
import uae from "./landing/content/ae";
import {
  loadPublicRates,
  loadUaePaymentConfig,
  withLiveStandardRate,
  withLiveWhoShipsRates,
} from "./lib/landing-data";
import { signupCountries } from "./lib/signup-countries";
import { pageMetadata } from "./lib/seo";
import { uaeMetadata } from "./uae/metadata";

// Two domains share this one app: seller.notmade.ae gets the UAE-only landing page (see
// app/components/landing/UaeLanding.tsx), everything else — seller.notmade.in, previews,
// localhost — gets India's. The Host header is the only signal; there's no ?market= query
// param or cookie scheme anymore, and no merged/neutral landing page.
export const dynamic = "force-dynamic";

function isUaeHost(): boolean {
  return (headers().get("host") || "").includes("notmade.ae");
}

export function generateMetadata(): Metadata {
  return isUaeHost() ? uaeMetadata : pageMetadata({ ...india.meta, path: "/", locale: "en_IN" });
}

export default async function Home() {
  if (isUaeHost()) {
    const [live, payments] = await Promise.all([loadPublicRates(), loadUaePaymentConfig()]);
    const rates = withLiveWhoShipsRates(withLiveStandardRate(uae.rates, live?.uae_local_pct), live?.uae_rate_card);
    return <UaeLanding rates={rates} payments={payments} signupOpen={signupCountries().includes("AE")} />;
  }
  const live = await loadPublicRates();
  return <IndiaLanding rates={withLiveStandardRate(india.rates, live?.india_pct)} />;
}

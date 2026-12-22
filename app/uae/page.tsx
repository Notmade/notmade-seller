import UaeLanding from "../components/landing/UaeLanding";
import uae from "../landing/content/ae";
import { loadPublicRates, loadUaePaymentConfig, withLiveStandardRate, withLiveWhoShipsRates } from "../lib/landing-data";
import { signupCountries } from "../lib/signup-countries";
import { uaeMetadata } from "./metadata";

// Direct link to the UAE landing page regardless of which domain it's opened on (seller.notmade.ae's
// own "/" already renders this — see app/page.tsx — this path is for a link shared from the India
// side, or an old bookmark). Reads SELLER_SIGNUP_COUNTRIES, live rates and live payment methods.
export const dynamic = "force-dynamic";

export const metadata = uaeMetadata;

export default async function UaePage() {
  const [live, payments] = await Promise.all([loadPublicRates(), loadUaePaymentConfig()]);
  const rates = withLiveWhoShipsRates(withLiveStandardRate(uae.rates, live?.uae_local_pct), live?.uae_rate_card);
  return <UaeLanding rates={rates} payments={payments} signupOpen={signupCountries().includes("AE")} />;
}

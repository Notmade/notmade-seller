import type { Metadata } from "next";
import SellerLanding from "./components/landing/SellerLanding";
import { pageMetadata } from "./lib/seo";

// One seller landing page for both India and the UAE — the country choice lives in registration
// (see /login?apply=1), not on separate marketing pages. /uae redirects here (app/uae/page.tsx).
export const metadata: Metadata = pageMetadata({
  title: "Sell on NOTMADE UAE | Register as a Seller",
  description: "Sell on notmade.ae. Set your own AED prices, ship or let NOTMADE fulfil, and get paid — one seller panel also used by our India sellers.",
  path: "/",
});

export default function Home() {
  return <SellerLanding />;
}

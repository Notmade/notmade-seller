import type { Metadata } from "next";
import SellerLanding from "./components/landing/SellerLanding";
import { pageMetadata } from "./lib/seo";

// One seller landing page for both India and the UAE — the country choice lives in registration
// (see /login?apply=1), not on separate marketing pages. /uae redirects here (app/uae/page.tsx).
export const metadata: Metadata = pageMetadata({
  title: "Sell on NOTMADE | India and UAE",
  description: "One seller panel for India and the UAE. Tell us where you sell when you register — your currency, agreement and payouts follow automatically.",
  path: "/",
});

export default function Home() {
  return <SellerLanding />;
}

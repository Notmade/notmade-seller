"use client";

import CountryPicker, { CountryFlag } from "../CountryPicker";

/** The first step of registration, in the hero: picking a country opens the sign-up for it. */
export function HeroCountry({ signup }: { signup: string }) {
  return (
    <div className="n-pick nh">
      <h2>Where is your business?</h2>
      <CountryPicker dark onPick={(code) => { window.location.assign(`${signup}&from=${code}`); }} />
    </div>
  );
}

const BAND = ["CN", "NG", "IT", "BR", "PK", "KR", "ZA", "FR", "ID", "MX", "TR", "KE", "US", "VN", "DE", "SA", "PH", "ES", "IN", "GH", "GB", "TH", "PL", "EG", "JP", "MA", "AU", "BD", "NL", "CL", "SG", "UG", "CA", "LK", "SE", "OM"];

/** One slow line of flags under the hero. Still for reduced motion. */
export function FlagBand() {
  return (
    <div className="n-band" aria-hidden>
      <div>{[...BAND, ...BAND].map((c, i) => <CountryFlag key={i} code={c} width={54} />)}</div>
    </div>
  );
}

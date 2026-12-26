"use client";

import { useId, useMemo, useRef, useState } from "react";
import { COUNTRIES, QUICK_PICKS, getCountry, searchCountries } from "../lib/countries";

export function CountryFlag({ code, width = 27 }: { code: string; width?: number }) {
  // eslint-disable-next-line @next/next/no-img-element -- static 1 KB SVGs, nothing to optimise
  return <img src={`/flags/${code.toLowerCase()}.svg`} alt="" width={width} height={Math.round(width / 1.5)} loading="lazy" decoding="async" className="cp-flag" />;
}

/** Every country with its flag: the usual ones on one tap, a search, and the full A to Z list. */
export default function CountryPicker({ onPick, dark = false, autoFocus = false }: { onPick: (code: string) => void; dark?: boolean; autoFocus?: boolean }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const results = useMemo(() => searchCountries(query), [query]);
  const typed = query.trim() !== "";

  return (
    <div className={dark ? "cp cp-dark" : "cp"}>
      <label htmlFor={id} className="cp-sr">Search your country</label>
      <div className="cp-search">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
        <input id={id} type="search" value={query} placeholder="Search your country" autoComplete="off" autoFocus={autoFocus} enterKeyHint="go"
          onChange={(e) => { setQuery(e.target.value); if (list.current) list.current.scrollTop = 0; }}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (typed && results[0]) onPick(results[0].code); } }} />
      </div>
      {!typed && (
        <div className="cp-quick" role="group" aria-label="Quick choices">
          {QUICK_PICKS.map((c) => (
            <button key={c} type="button" onClick={() => onPick(c)} aria-label={`Start with ${getCountry(c)!.name}`} title={getCountry(c)!.name}><CountryFlag code={c} width={36} /></button>
          ))}
        </div>
      )}
      <ul ref={list} className="cp-list" aria-label="Countries">
        {results.map((c) => (
          <li key={c.code}><button type="button" onClick={() => onPick(c.code)}><CountryFlag code={c.code} /><span>{c.name}</span></button></li>
        ))}
        {!results.length && <li className="cp-none">No country matches “{query.trim()}”. Check the spelling.</li>}
      </ul>
      <p className="cp-count" aria-live="polite">{typed ? `${results.length} ${results.length === 1 ? "match" : "matches"}` : `${COUNTRIES.length} countries and territories`}</p>
    </div>
  );
}

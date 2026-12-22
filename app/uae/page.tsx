import { redirect } from "next/navigation";

// The UAE and India marketing pages merged into one seller landing (app/page.tsx) — the country
// choice now happens at registration instead. Old /uae links and bookmarks land on the one page.
export default function UaePage(): never {
  redirect("/");
}

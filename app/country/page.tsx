import { redirect } from "next/navigation";

// The country is chosen from the full list at the start of registration. Kept for old links.
export default function ChooseCountry(): never {
  redirect("/login?apply=1");
}

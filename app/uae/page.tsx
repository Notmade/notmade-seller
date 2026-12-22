import { redirect } from "next/navigation";

// "/" now serves the same UAE-only landing page on both domains, so this old path is just a
// redirect for existing links and bookmarks.
export default function UaePage(): never {
  redirect("/");
}

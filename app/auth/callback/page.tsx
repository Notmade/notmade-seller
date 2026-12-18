"use client";

// Lands here when an existing seller reconnects (or connects for the first time) via the
// Shopify Supply/Sell install flow: the backend already matched their Shopify store's email to
// an account they already have, so this page just picks up the one-time session token it minted
// and drops them straight into the dashboard — no separate login screen, no re-signing anything.

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { setToken } from "../../lib/seller-api";

function Callback() {
  const router = useRouter();
  const params = useSearchParams();

  useEffect(() => {
    const token = params.get("token");
    if (!token) {
      router.replace("/login");
      return;
    }
    setToken(token);
    router.replace("/dashboard");
  }, [params, router]);

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "-apple-system, sans-serif", color: "#5B5349",
    }}>
      Signing you in…
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={null}>
      <Callback />
    </Suspense>
  );
}

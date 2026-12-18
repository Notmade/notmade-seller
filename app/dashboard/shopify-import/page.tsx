"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api, ApiError, type Category, type ShopifyStagedProduct } from "../../lib/seller-api";
import { useDashboardSeller, useSellerCurrency } from "../seller-context";
import { Alert, Badge, Button, Card, EmptyState, Field, PageHeader, PageSkeleton, PriceInput } from "../../components/portal-ui";
import CategoryPicker from "../../components/CategoryPicker";

type PriceMode = "shopify" | "manual";

/** Per-row editable state: which category it'll land in, and whether to sell at Shopify's own
 * price or a price the seller sets here. Keyed by the staged row's id. */
interface RowState {
  category_id: string;
  mode: PriceMode;
  manual_price: string;
}

export default function ShopifyImportPage() {
  const me = useDashboardSeller();
  const { country, currency, fmt } = useSellerCurrency();
  const locked = !!me.agreement?.resign_required;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [connected, setConnected] = useState(true);
  const [shopDomain, setShopDomain] = useState<string | null>(null);
  const [products, setProducts] = useState<ShopifyStagedProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [rows, setRows] = useState<Record<string, RowState>>({});
  const [importing, setImporting] = useState<string | null>(null);
  const [rowError, setRowError] = useState<Record<string, string>>({});
  const [importedCount, setImportedCount] = useState(0);

  useEffect(() => {
    void (async () => {
      try {
        const [staged, cats] = await Promise.all([api.shopifyStaged(), api.categories()]);
        setConnected(staged.connected);
        setShopDomain(staged.shop_domain || null);
        setProducts(staged.products);
        setCategories(cats.categories);
        setRows(Object.fromEntries(staged.products.map(p => [p.id, {
          category_id: "",
          mode: p.suggested_price != null ? "shopify" : "manual",
          manual_price: p.suggested_price != null ? String(p.suggested_price) : "",
        } as RowState])));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load your Shopify catalogue");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const setRow = (id: string, patch: Partial<RowState>) => setRows(r => ({ ...r, [id]: { ...r[id], ...patch } }));

  const importOne = async (p: ShopifyStagedProduct) => {
    const row = rows[p.id];
    setRowError(e => ({ ...e, [p.id]: "" }));
    if (!row?.category_id) { setRowError(e => ({ ...e, [p.id]: "Choose a category first" })); return; }
    let price: number | undefined;
    if (row.mode === "manual") {
      price = Number(row.manual_price);
      if (!(price > 0)) { setRowError(e => ({ ...e, [p.id]: "Enter a price" })); return; }
    }
    setImporting(p.id);
    try {
      await api.shopifyImport(p.id, { category_id: row.category_id, ...(price !== undefined ? { price } : {}) });
      setProducts(ps => ps.filter(x => x.id !== p.id));
      setImportedCount(c => c + 1);
    } catch (err) {
      setRowError(e => ({ ...e, [p.id]: err instanceof ApiError ? err.message : "Could not import this product" }));
    } finally {
      setImporting(null);
    }
  };

  const sub = useMemo(() => {
    if (!connected) return undefined;
    return shopDomain ? `Your Shopify catalogue at ${shopDomain} — pick a category and a price, then import.` : undefined;
  }, [connected, shopDomain]);

  if (loading) return <PageSkeleton stats={0} rows={4} />;

  return (
    <>
      <PageHeader title="Import from Shopify" sub={sub} />
      {error && <div style={{ marginBottom: 16 }}><Alert>{error}</Alert></div>}
      {importedCount > 0 && (
        <div style={{ marginBottom: 16 }}>
          <Alert kind="success">
            {importedCount} {importedCount === 1 ? "product" : "products"} imported — waiting for admin review, same as anything you add manually. {" "}
            <Link href="/dashboard/products?filter=pending" style={{ fontWeight: 700 }}>View in your catalogue</Link>
          </Alert>
        </div>
      )}

      {!connected && (
        <EmptyState
          title="No Shopify store connected"
          sub="Connect your Shopify store from the install link in your welcome email, and your catalogue will show up here to import, one click at a time."
        />
      )}

      {connected && products.length === 0 && (
        <EmptyState
          title="Nothing left to import"
          sub="Every product from your connected Shopify store is already imported, or your store's catalogue is empty. New Shopify products show up here automatically."
        />
      )}

      {connected && products.length > 0 && (
        <div style={{ display: "grid", gap: 14 }}>
          {products.map(p => {
            const row = rows[p.id];
            if (!row) return null;
            const busy = importing === p.id;
            return (
              <Card key={p.id}>
                <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                  <img
                    src={p.images[0] || ""}
                    alt=""
                    width={84}
                    height={84}
                    style={{ objectFit: "cover", borderRadius: 10, background: "#F5F5F5", flex: "none" }}
                  />
                  <div style={{ flex: "1 1 260px", minWidth: 220 }}>
                    <p style={{ fontSize: 15, fontWeight: 700, color: "#111111" }}>{p.title}</p>
                    <p style={{ fontSize: 13, color: "#888888", marginTop: 2 }}>
                      {p.variant_count} {p.variant_count === 1 ? "variant" : "variants"} · {p.total_stock} in stock
                      {p.category_guess ? ` · looks like ${p.category_guess}` : ""}
                    </p>
                  </div>

                  <div style={{ flex: "1 1 220px", minWidth: 200 }}>
                    <Field label="Category">
                      <CategoryPicker
                        id={`cat-${p.id}`}
                        categories={categories}
                        value={row.category_id}
                        onChange={id => setRow(p.id, { category_id: id })}
                      />
                    </Field>
                  </div>

                  <div style={{ flex: "1 1 240px", minWidth: 220 }}>
                    <Field label="Sell price">
                      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                        <Button
                          variant={row.mode === "shopify" ? "primary" : "secondary"}
                          disabled={p.suggested_price == null}
                          onClick={() => setRow(p.id, { mode: "shopify" })}
                          style={{ fontSize: 13, padding: "7px 12px" }}
                        >
                          Same as Shopify{p.suggested_price != null ? ` (${fmt(p.suggested_price)})` : ""}
                        </Button>
                        <Button
                          variant={row.mode === "manual" ? "primary" : "secondary"}
                          onClick={() => setRow(p.id, { mode: "manual", manual_price: row.manual_price || (p.suggested_price != null ? String(p.suggested_price) : "") })}
                          style={{ fontSize: 13, padding: "7px 12px" }}
                        >
                          Set my own price
                        </Button>
                      </div>
                      {row.mode === "manual" && (
                        <PriceInput
                          id={`price-${p.id}`}
                          country={country}
                          value={row.manual_price}
                          onChange={v => setRow(p.id, { manual_price: v })}
                          required
                        />
                      )}
                    </Field>
                  </div>

                  <div style={{ flex: "none", alignSelf: "flex-end" }}>
                    <Button onClick={() => void importOne(p)} disabled={busy || locked}>
                      {busy ? "Importing…" : "Import"}
                    </Button>
                  </div>
                </div>
                {rowError[p.id] && <div style={{ marginTop: 10 }}><Alert>{rowError[p.id]}</Alert></div>}
              </Card>
            );
          })}
        </div>
      )}

      {locked && (
        <div style={{ marginTop: 16 }}>
          <Badge status="pending" label="Sign your updated agreement to import products" />
        </div>
      )}
    </>
  );
}

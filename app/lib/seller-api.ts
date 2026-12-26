// Client for the NOTMADE backend seller endpoints (/seller-auth/*, /seller/*).
// Auth is a 30-day seller JWT sent as a Bearer token.

import type { Currency, Money } from "./currency";
import type { FulfilmentMode, RateCard } from "./rate-card";
import { SELL_CATEGORIES_KEY } from "./sell-categories";

export type { Currency, Money } from "./currency";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");

const TOKEN_KEY = "nm_seller_token";
const SHOPIFY_SHOP_KEY = "nm_pending_shopify_shop";
// Presence-only cookie so middleware can gate routes; the JWT itself never goes in a cookie.
const COOKIE = "nm_seller";
const COUNTRY_COOKIE = "nm_seller_country";

// ─── Session ────────────────────────────────────────────────────────────────

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}

export function setToken(token: string): void {
  try { localStorage.setItem(TOKEN_KEY, token); } catch { /* storage blocked */ }
  document.cookie = `${COOKIE}=1; path=/; max-age=${30 * 24 * 60 * 60}; samesite=lax`;
}

export function clearSession(): void {
  try { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(SELL_CATEGORIES_KEY); } catch { /* storage blocked */ }
  document.cookie = `${COOKIE}=; path=/; max-age=0; samesite=lax`;
  document.cookie = `${COUNTRY_COOKIE}=; path=/; max-age=0; samesite=lax`;
}

// ─── Shopify signup hand-off ────────────────────────────────────────────────
// A merchant arriving from the Shopify welcome page carries ?shop= on /login, but the OTP step
// redirects to /onboarding with no query string — so /login stashes it here, /onboarding's
// signup submit reads it (sending it as body.shop, which links the Shopify connection to the
// new seller account server-side) and clears it once the signup actually succeeds.
// Read with peekPendingShopifyShop() (non-destructive) when building the signup request, and
// only call takePendingShopifyShop() to clear it after api.signup() resolves — details validation
// can fail server-side (duplicate phone/email, etc.) and send the seller back to fix a field and
// resubmit, so clearing on read alone would silently drop the shop link on that first failed try.
export function rememberPendingShopifyShop(shop: string): void {
  try { sessionStorage.setItem(SHOPIFY_SHOP_KEY, shop); } catch { /* storage blocked */ }
}
export function peekPendingShopifyShop(): string | null {
  try { return sessionStorage.getItem(SHOPIFY_SHOP_KEY); } catch { return null; }
}
export function takePendingShopifyShop(): string | null {
  try {
    const v = sessionStorage.getItem(SHOPIFY_SHOP_KEY);
    if (v) sessionStorage.removeItem(SHOPIFY_SHOP_KEY);
    return v;
  } catch { return null; }
}

/** Tells server-rendered legal pages which country's text to show. Display hint only. */
export function rememberSellerCountry(country: string): void {
  document.cookie = `${COUNTRY_COOKIE}=${country}; path=/; max-age=${30 * 24 * 60 * 60}; samesite=lax`;
}

// ─── Types (mirror backend responses) ─────────────────────────────────────────

export type OnboardingStatus =
  | "pending_details" | "pending_agreement" | "pending_review" | "approved" | "rejected" | "suspended";

export type OtpPurpose = "login" | "signup" | "agreement";

export type SellerCountry = "IN" | "AE";

/** Agreement and rate status of a UAE-based seller, from GET /seller/me. */
export interface UaeStatus {
  seller_country: SellerCountry;
  ready: boolean;
  required_agreement_version: string;
  signed_agreement_version: string | null;
  signed_at: string | null;
  commission_pct: number | null;
}

/** Main agreement state from GET /seller/me. resign_required: signed an older version than the current one for their country. */
export interface AgreementStatus {
  seller_country: "IN" | "AE" | "OTHER";
  required_version: string | null;
  required_open: boolean;
  signed_version: string | null;
  signed_at: string | null;
  resign_required: boolean;
}

/** Effective rates from GET /seller/me. */
export interface SellerCommission {
  pricing: "seller_controlled";
  india_pct: number | null;
}

/** GET /seller/commission-rates — shown at registration. */
export interface CommissionRates {
  india_pct: number | null;
  uae_local_pct: number | null;
  /** What a new seller signs, or null before migration 069. */
  uae_rate_card: RateCard | null;
  india_rate_card: RateCard | null;
}

export interface Seller {
  id: string;
  email: string;
  legal_name: string | null;
  business_name: string | null;
  brand_name: string | null;
  contact_name: string | null;
  phone: string | null;
  address_line: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  gst_registered: boolean | null;
  gstin: string | null;
  pan_number: string | null;
  aadhaar_last4: string | null;
  pricing_model: "managed" | "seller_controlled" | null;
  commission_rate: number | null;
  uae_commission_rate: number | null;
  onboarding_status: OnboardingStatus | null;
  agreement_signed_at: string | null;
  logo_url: string | null;
  created_at: string;
  // Migration 045 — absent until it runs
  seller_country?: SellerCountry | null;
  uae_agreement_version?: string | null;
  trade_licence_number?: string | null;
  trn?: string | null;
  uae_id_type?: "emirates_id" | "passport" | null;
  emirates_id_last4?: string | null;
  emirate?: string | null;
  iban?: string | null;
  /** Where the seller is based (ISO code). A seller outside the UAE sells on the UAE store like any other. Absent on older accounts. */
  business_country?: string | null;
  business_type?: "company" | "individual" | null;
  registration_number?: string | null;
  tax_number?: string | null;
  id_document_type?: "passport" | "national_id" | null;
  /** Who ships this UAE seller's phones and laptops. Locked once they sign. */
  default_fulfilment_mode?: FulfilmentMode | null;
  /** Saved low-stock alert level. Absent until the backend stores it. */
  low_stock_threshold?: number | null;
  // Migration 048
  agreement_version?: string | null;
  /** Merged in from GET /seller/me */
  uae?: UaeStatus;
  agreement?: AgreementStatus;
  commission?: SellerCommission;
  /** The seller's own rates. Null when the backend cannot read them. */
  rate_card?: RateCard | null;
}

export interface VerifyOtpResponse {
  token: string;
  seller_id: string | null;
  onboarding_status: OnboardingStatus;
  is_new: boolean;
}

export type DocType =
  | "gst_certificate" | "aadhaar_front" | "aadhaar_back" | "pan_card"
  | "trade_licence" | "emirates_id_front" | "emirates_id_back" | "passport" | "logo"
  | "business_registration" | "national_id";

export interface SellerDocument {
  id: string;
  doc_type: DocType;
  mime_type: string;
  size_bytes: number;
  created_at: string;
}

export interface OnboardingState {
  onboarding_status: OnboardingStatus;
  next_step: "details" | "documents" | "agreement" | "review" | "done" | "rejected" | "suspended";
  missing_fields: string[];
  required_documents: DocType[];
  uploaded_documents: DocType[];
  missing_documents: DocType[];
  agreement_signed: boolean;
  agreement_signed_at: string | null;
  seller_country?: SellerCountry;
  bank_details_complete?: boolean;
  /** The registration fee, for the note on screen. It never holds a step back. */
  registration_fee_status?: "pending" | "paid" | null;
}

export interface Agreement {
  version: string;
  title: string;
  /** Signed markdown; agreement_hash covers exactly this */
  text: string;
  /** Sanitised HTML rendered by the backend from `text` */
  html: string;
  /** `text` with all markdown markers removed, for downloads */
  plain_text: string;
  agreement_hash: string;
  pricing_model: string;
  /** Null when several rates apply: read commission_terms. */
  commission_rate?: number | null;
  /** Null on in-v2, absent on a stored signed record. */
  commission_terms?: AgreementTerms | null;
  includes_uae_clause: boolean;
  signed: boolean;
  signed_at?: string | null;
}

/** The rates an agreement quotes. Several rates on `rate_card`, one in `pct` on `override` or `legacy`. */
export interface AgreementTerms {
  basis: "rate_card" | "override" | "legacy";
  version: string | null;
  effective_from: string | null;
  pct: number | null;
  default_fulfilment_mode?: FulfilmentMode | null;
  phones_laptops?: number;
  handmade?: number;
  default?: number;
}

export type SignBody = { code: string; signer_name: string; agreement_hash: string };

export interface SignedAgreement {
  id: string;
  version: string;
  title: string;
  agreement_hash: string;
  signer_name: string;
  signed_at: string;
  html: string;
  plain_text: string;
}

/** GET /seller/bank-details. Numbers come back masked; the full value is only ever sent in. */
export interface BankDetails {
  country: SellerCountry;
  complete: boolean;
  /** Based outside the UAE: paid to a foreign account by SWIFT. */
  overseas?: boolean;
  bank: { account_holder_name: string | null; bank_name: string | null; iban?: string | null; account_number?: string | null; ifsc?: string | null; swift?: string | null };
}

export type BankDetailsBody =
  | { account_holder_name: string; account_number: string; ifsc: string; bank_name?: string }
  | { iban: string; account_holder_name?: string; bank_name?: string }
  | { account_holder_name: string; bank_name: string; account_number: string; swift: string };

export interface Category {
  id: string; name: string; slug: string;
  /** Picker group. Optional: categories are grouped by keyword until the backend sends it. */
  group?: string | null;
  /** UAE sellers on a rate card only. Show the who-ships choice only when this is true. */
  fulfilment_mode_applies?: boolean;
  /** Rate-card sellers: the rate-card group this category pays. */
  commission_group?: string;
}

// ─── Shopify one-click import (GET /seller/shopify/staged, POST /seller/shopify/import/:id) ─────────

export interface ShopifyStagedProduct {
  id: string;
  title: string;
  description: string | null;
  category_guess: string | null;
  images: string[];
  /** Shopify's own lowest variant price — pre-filled and editable on import. Null if Shopify sent no price. */
  suggested_price: number | null;
  total_stock: number;
  variant_count: number;
}

export interface ShopifyStagedResponse {
  connected: boolean;
  shop_domain?: string;
  products: ShopifyStagedProduct[];
}

// ─── Bulk upload (GET /seller/bulk/template and friends). One file is one category. ─────────────────

export interface BulkCategory extends Category {
  /** Apparel and fashion: the template has Size, Colour and Fit. */
  uses_sizes: boolean;
  size_set: string | null;
}

export interface BulkColumn {
  key: string;
  /** The sheet header, e.g. "price (INR)". */
  header: string;
  required: boolean;
  type: "locked" | "text" | "number" | "list";
  /** The locked value (the category). */
  value?: string;
  /** Dropdown values. */
  values?: string[];
  note: string;
}

export interface BulkWhoShipsOption {
  fulfilment_mode: FulfilmentMode;
  label: string;
  /** What the seller pays in all. */
  pct: number | null;
  commission_pct: number | null;
  /** NOTMADE shipping charge inside `pct`. Null where there is none. */
  shipping_charge_pct: number | null;
}

/** The commission on this category from the seller's own terms, worked out by the backend's order pricing. */
export interface BulkCommission {
  status: "active" | "pending_approval" | "legacy";
  terms_version: string;
  source: string;
  group: string;
  group_label: string;
  mapped: boolean;
  pct: number | null;
  shipping_included: boolean;
  who_ships: { sets_rate: boolean; default_mode: FulfilmentMode; options: BulkWhoShipsOption[] } | null;
  settlement_days: number;
}

export interface BulkTemplate {
  category: { id: string; name: string; slug: string };
  country: SellerCountry;
  currency: Currency;
  uses_sizes: boolean;
  size_set: { key: string; label: string; sizes: string[] } | null;
  fit_values: string[];
  who_ships: { value: string; fulfilment_mode: FulfilmentMode }[] | null;
  columns: BulkColumn[];
  limits: { max_rows: number; min_photos: number; max_photos: number; max_variants_per_group: number; max_price: number; max_stock: number };
  commission: BulkCommission;
  can_submit: boolean;
}

export interface BulkRowError { field: string; code: string; message: string }
export interface BulkRowResult { line: number; group: string | null; ok: boolean; errors: BulkRowError[] }
/** One entry of image_files as the backend reads it: a file the seller picks, a public Drive file, or a link it cannot use. */
export interface BulkPhoto { source: "file" | "drive" | "link"; name: string; drive_id?: string; link?: string; code?: string }
export interface BulkProductResult { key: string | null; lines: number[]; name: string | null; variants: number; image_files: string[]; photos?: BulkPhoto[]; ok: boolean }
export interface BulkValidation {
  category: { id: string; name: string; slug: string };
  currency: Currency;
  rows: BulkRowResult[];
  products: BulkProductResult[];
  summary: { rows: number; valid_rows: number; invalid_rows: number; products: number; valid_products: number };
}
/** One sheet row as sent to the backend: cells by column key, plus the sheet line. */
export type BulkRowInput = { line: number } & Record<string, string | number>;

export interface Product {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  category_id: string | null;
  sizes: string[] | null;
  stock: number | null;
  price_inr: number | null;
  original_price_inr: number | null;
  price_aed: number | null;
  original_price_aed?: number | null;
  /** Seller's own product ID. Absent until the backend stores it. */
  sku?: string | null;
  /** "draft" products are private to the seller. Absent until the backend supports drafts. */
  status?: "draft" | null;
  images: string[] | null;
  is_live: boolean | null;
  approval_status: "pending" | "approved" | "rejected" | null;
  rejection_reason: string | null;
  submitted_at: string | null;
  reviewed_at: string | null;
  created_at: string;
  product_variants: { id?: string; size: string; stock: number; is_active: boolean }[] | null;
  /** Options beyond Size (migration 047). Values of non-Size options may carry an ordered gallery. */
  options?: ProductOption[] | null;
  variants?: ProductVariant[] | null;
  size_and_fit?: string | null;
  fulfilment_mode?: FulfilmentMode | null;
  /** The latest change to an approved product (migration 081). Null when there is none. */
  pending_change?: PendingChange | null;
}

export interface ProductVariant {
  id: string; label?: string | null; sku?: string | null; option_values: Record<string, string>; stock: number; is_active: boolean;
  image_url?: string | null; image_jpg_url?: string | null;
}

export type ChangeField = "name" | "description" | "category" | "price" | "images" | "variants" | "size_and_fit" | "fulfilment_mode";
export type ChangeStatus = "pending" | "approved" | "partially_approved" | "rejected";

/** A change to an approved product. While pending, the live listing stays as it is; `preview` is how it will look. */
export interface PendingChange {
  id: string;
  status: ChangeStatus;
  fields: ChangeField[];
  labels: string[];
  submitted_at: string;
  reviewed_at: string | null;
  rejection_reason: string | null;
  decisions: Partial<Record<ChangeField, "approved" | "rejected">> | null;
  preview?: Product;
}

/** PUT /seller/products/:id. 202 = waiting for approval (pending_fields), 200 = applied at once (stock) or nothing changed. */
export interface ProductSaveResult { product: Product; pending_fields?: ChangeField[]; stock_updated?: boolean; message?: string }

/** One line for PATCH /seller/inventory: absolute stock of a product without variants, or of one variant. */
export interface InventoryLine { product_id: string; variant_id?: string; stock: number }

// ─── Add photos to existing products ──────────────────────────────────────────
export interface PhotoAddTemplate { columns: string[]; required: string[]; note: string; max_photos: number; max_rows: number }
export interface PhotoAddRowInput { line: number; product_name?: string; product_id?: string; sku?: string; image_links?: string; variant_or_colour?: string }
export type PhotoAddTarget =
  | { kind: "product"; label: string }
  | { kind: "colour"; option: string; value: string; label: string }
  | { kind: "sku"; variant_id: string; label: string };
export interface PhotoAddRowResult {
  line: number; ok: boolean; errors: BulkRowError[]; product: { id: string; name: string } | null; target: PhotoAddTarget | null;
  current_photos: number | null; photos: BulkPhoto[];
}

export interface OptionImage { url: string; jpg_url: string | null }
export interface ProductOption {
  name: string;
  values: { value: string; image_url?: string | null; image_jpg_url?: string | null; images?: OptionImage[] }[];
}

/** One order on the Delivery Timeline page: the orders-page shape plus the delivery promise. */
export interface DeliveryStage { key: string; label: string; at: string | null; due_by: string | null; done: boolean; late: boolean }
export interface DeliveryInfo {
  lane: "uae" | "ncr_express" | "pan_india";
  expected_delivery_at: string;
  expected_from: string | null;
  expected_label: string;
  current_stage: string;
  closed: boolean;
  stages: DeliveryStage[];
  delayed: boolean;
  delay: { stage: string; label: string; due_by: string; overdue_hours: number } | null;
}
export interface DeliveryRules {
  ncr_express: { enabled: boolean; hours: number; window_start: string; window_end: string };
  pan_india: { min_days: number; max_days: number };
  uae: { min_days: number; max_days: number };
  sla_hours: { accept: number; ready: number; pickup: number };
}

export interface OrderItem {
  product_id: string;
  product_name: string;
  product_image: string | null;
  size: string | null;
  quantity: number;
  unit_price: number;
  line_total: number;
  /** Variant snapshot: label falls back to the size, image to the product image */
  variant_id: string | null;
  label: string | null;
  image: string | null;
  option_values: Record<string, string>;
  market_unit_price: number | null;
  market_currency: string | null;
  /** Null except on rate-card lines. */
  fulfilment_mode?: "seller_ships" | "notmade_ships" | null;
}

export type OrderBucket = "new" | "accepted" | "ready" | "shipped" | "delivered" | "cancelled" | "returns";
export type StageKey = "placed" | "accepted" | "ready" | "awb" | "picked_up" | "in_transit" | "delivered";

export interface TimelineStep { key: StageKey; label: string; done: boolean; current: boolean; at: string | null }

/** Commission on this seller's lines. Rates come from the backend. */
export interface OrderCommission {
  type: string;
  label: string;
  pct: number | null;
  currency: Currency;
  gross: number;
  commission: number | null;
  payout: number | null;
  /** true once the rate was locked in at accept */
  snapshot: boolean;
}

export interface Order {
  ref_no: string;
  status: string;
  payment_method: string | null;
  created_at: string;
  customer_name: string | null;
  city: string | null;
  pincode: string | null;
  region: "in" | "ae";
  items: OrderItem[];
  seller_subtotal: number;
  order_total: number | null;
  multi_seller: boolean;
  seller_status: SellerOrderStatus | null;
  seller_accepted_at: string | null;
  seller_rejected_at: string | null;
  seller_reject_reason: string | null;
  cancel_reason: string | null;
  bucket: OrderBucket;
  stage: StageKey;
  timeline: TimelineStep[];
  sla_due_at: string | null;
  ready_at: string | null;
  package_weight_kg: number | null;
  waybill: string | null;
  courier: string | null;
  courier_status: string | null;
  pickup_status: string | null;
  awb_generated_at: string | null;
  label_available: boolean;
  /** Delhivery AWB generated, or (UAE) a courier partner assigned by NOTMADE — tracking number optional */
  courier_assigned?: boolean;
  /** UAE: NOTMADE assigns a courier partner (no Delhivery, no label) */
  manual_courier?: boolean;
  pickup_note?: string | null;
  handed_over_at?: string | null;
  /** Tracking entered by a seller who ships the order themselves. */
  tracking_id?: string | null;
  commission: OrderCommission;
  settlement_days: number;
  settlement_date: string | null;
  has_unboxing_video: boolean;
  unboxing_video_status: UnboxingVideoStatus | null;
}

export type SellerOrderStatus = "awaiting" | "accepted" | "rejected";
export type UnboxingVideoStatus = "pending_review" | "approved" | "rejected";

export const REJECT_REASONS = ["Out of stock", "Can't fulfil in time", "Other"] as const;
export type RejectReason = (typeof REJECT_REASONS)[number];

export interface DashboardData {
  today: { orders: number; payout: Money };
  pending_accept: { count: number; overdue: number; next_due_at: string | null };
  ready_for_pickup: { count: number; awaiting_awb: number; awb_generated: number };
  counts: Record<OrderBucket, number>;
  earnings: { today: Money; month: Money; delivered_lifetime: Money };
  next_settlement: { date: string; amount: Money; source: "payout" | "estimate" } | null;
  settlement_days: number;
  low_stock: { count: number; threshold: number; items: { product_id: string; name: string; variant: string | null; stock: number; image: string | null }[] };
  returns: { open: number };
  products: { total: number; live: number; pending: number; rejected: number };
  sla_hours: number;
  recent_orders: Order[];
}

export interface SellerNotification {
  id: string;
  type: "new_order" | "reminder" | "awb_ready" | "cancelled" | "payout" | "product";
  urgent: boolean;
  title: string;
  body: string;
  href: string;
  at: string;
  /** Read state kept on the seller by the backend. */
  read?: boolean;
}

export interface Payout {
  id: string;
  amount: number;
  commission: number | null;
  currency: Currency;
  status: "paid" | "pending";
  due_date: string | null;
  paid_at: string | null;
  reference: string | null;
  invoice_url: string | null;
  created_at: string;
}

export interface UpcomingSettlement {
  ref_no: string; settlement_date: string; currency: Currency;
  gross: number; commission: number | null; commission_pct: number | null; payout: number | null;
}

export interface PayoutsData {
  payouts: Payout[];
  upcoming: UpcomingSettlement[];
  totals: { paid: Money; scheduled: Money; upcoming: Money };
  settlement_days: number;
  bank_details_complete?: boolean;
  /** True for a rate-card seller with no bank details: payouts build up but none can be paid. */
  payout_blocked?: boolean;
}

export interface ReturnRequest {
  id: string; order_ref: string | null; product_id: string | null; product_name: string | null;
  type: string; reason: string | null; status: string; size_ordered: string | null; size_requested: string | null;
  has_video: boolean; created_at: string; resolved_at: string | null;
}

export interface UnboxingVideo {
  url: string | null;
  expires_in: number | null;
  status: UnboxingVideoStatus;
  uploaded_at: string | null;
}

export interface TrackingInput { courier: string; tracking_id: string }

/** Store traffic for the seller's products. Everything else on Analytics is computed from orders. */
export interface SellerAnalytics { product_views: number; orders: number }

// ─── Request helper ─────────────────────────────────────────────────────────

export class ApiError extends Error {
  status: number;
  data: Record<string, unknown>;
  constructor(status: number, message: string, data: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !(init.body instanceof FormData)) headers.set("Content-Type", "application/json");

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, headers });
  } catch {
    throw new ApiError(0, "Network error. Check your connection and try again.", {});
  }
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const msg = typeof data.error === "string" ? data.error : "Something went wrong on our side. Please try again.";
    throw new ApiError(res.status, msg, data);
  }
  return data as T;
}

/** True when the backend does not serve this endpoint yet. */
export const isNotLive = (err: unknown) => err instanceof ApiError && err.status === 404;

const post = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: "POST", body: body instanceof FormData ? body : JSON.stringify(body ?? {}) });

// ─── Endpoints ──────────────────────────────────────────────────────────────

export const api = {
  sendOtp: (email: string, purpose: OtpPurpose) =>
    post<{ success: true; message: string; expires_in_seconds: number }>("/seller-auth/send-otp", { email, purpose }),
  verifyOtp: (email: string, code: string, purpose: "login" | "signup") =>
    post<VerifyOtpResponse>("/seller-auth/verify-otp", { email, code, purpose }),
  // Password login for the fixed Shopify-reviewer test account only (see /review-login).
  testLogin: (password: string) =>
    post<{ token: string; seller_id: string; onboarding_status: string }>("/seller-auth/test-login", { password }),

  me: async () => {
    const r = await request<{ seller: Seller; uae?: UaeStatus; agreement?: AgreementStatus; commission?: SellerCommission; rate_card?: RateCard | null }>("/seller/me");
    return { seller: r.seller ? { ...r.seller, uae: r.uae, agreement: r.agreement, commission: r.commission, rate_card: r.rate_card } : r.seller };
  },
  commissionRates: () => request<CommissionRates>("/seller/commission-rates"),
  signup: (body: Record<string, unknown>) =>
    post<{ seller: Seller; token?: string; required_documents: DocType[] }>("/seller/signup", body),
  onboardingStatus: () => request<OnboardingState>("/seller/onboarding-status"),

  documents: () => request<{ documents: SellerDocument[] }>("/seller/documents"),
  uploadDocument: (docType: DocType, file: File) => {
    const fd = new FormData();
    fd.append("doc_type", docType);
    fd.append("file", file);
    return post<{ document: SellerDocument }>("/seller/documents", fd);
  },

  agreement: () => request<Agreement>("/seller/agreement"),
  signedAgreements: () => request<{ agreements: SignedAgreement[] }>("/seller/agreements/signed"),
  signAgreement: (body: SignBody) =>
    post<{ agreement: { id: string; version: string; signed_at: string }; onboarding_status: OnboardingStatus }>(
      "/seller/agreement/sign", body),

  categories: () => request<{ categories: Category[] }>("/seller/categories"),
  shopifyStaged: () => request<ShopifyStagedResponse>("/seller/shopify/staged"),
  /** price omitted uses Shopify's own price (suggested_price); send it to price your own way instead. */
  shopifyImport: (id: string, body: { category_id: string; price?: number }) =>
    post<{ product: Product }>(`/seller/shopify/import/${id}`, body),
  bulkCategories: () => request<{ categories: BulkCategory[] }>("/seller/bulk/categories"),
  bulkTemplate: (categoryId: string) => request<BulkTemplate>(`/seller/bulk/template?category_id=${encodeURIComponent(categoryId)}`),
  bulkValidate: (categoryId: string, rows: BulkRowInput[]) => post<BulkValidation>("/seller/bulk/validate", { category_id: categoryId, rows }),
  /** One product: its rows and its photos, in the order the rows name them. */
  bulkCreate: (categoryId: string, rows: BulkRowInput[], photos: File[]) => {
    const fd = new FormData();
    fd.append("category_id", categoryId);
    fd.append("rows", JSON.stringify(rows));
    photos.forEach((f) => fd.append("images", f));
    return post<{ product: Product; lines: number[]; key: string | null }>("/seller/bulk/products", fd);
  },
  /** One public Google Drive photo, downloaded by the backend (jpg/png/webp, max 8MB). Errors carry the reason to show. */
  importDrivePhoto: async (link: string): Promise<Blob> => {
    const headers = new Headers({ "Content-Type": "application/json" });
    const token = getToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
    let res: Response;
    try {
      res = await fetch(`${API_URL}/seller/products/import-image`, { method: "POST", headers, body: JSON.stringify({ url: link }) });
    } catch {
      throw new ApiError(0, "Network error. Check your connection and try again.", { code: "NETWORK" });
    }
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      throw new ApiError(res.status, typeof data.error === "string" ? data.error : "We could not download this photo from Google Drive. Try again.", data);
    }
    return res.blob();
  },
  products: () => request<{ products: Product[] }>("/seller/products"),
  createProduct: (fd: FormData) => post<{ product: Product }>("/seller/products", fd),
  /** An approved product stays live as it is: stock applies at once, everything else waits for NOTMADE's approval. */
  updateProduct: (id: string, fd: FormData) =>
    request<ProductSaveResult>(`/seller/products/${id}`, { method: "PUT", body: fd }),
  /** Withdraws the change waiting for approval. The live listing is not touched. */
  cancelPendingChange: (id: string) => request<{ product: Product; cancelled: true }>(`/seller/products/${id}/pending-change`, { method: "DELETE" }),
  deleteProduct: (id: string) => request<{ success: true }>(`/seller/products/${id}`, { method: "DELETE" }),

  /** Stock only, applied at once with no review: PATCH /seller/inventory, up to 100 lines, all or none. */
  updateInventory: (items: InventoryLine[]) =>
    request<{ items: unknown[] }>("/seller/inventory", { method: "PATCH", body: JSON.stringify({ items }) }),
  saveSettings: (body: { low_stock_threshold: number }) =>
    request<{ low_stock_threshold: number }>("/seller/inventory/threshold", { method: "PUT", body: JSON.stringify(body) }),

  photoAddTemplate: () => request<PhotoAddTemplate>("/seller/products/photos/template"),
  photoAddValidate: (rows: PhotoAddRowInput[]) =>
    post<{ rows: PhotoAddRowResult[]; summary: { rows: number; ok: number; errors: number } }>("/seller/products/photos/validate", { rows }),
  /** One row: its photos in the order the row names them (Drive photos as drive-<id>.<ext>). Goes to approval. */
  photoAddSubmit: (row: PhotoAddRowInput, photos: File[]) => {
    const fd = new FormData();
    fd.append("row", JSON.stringify(row));
    photos.forEach((f) => fd.append("images", f));
    return post<ProductSaveResult & { line: number; added: number }>("/seller/products/photos", fd);
  },
  analytics: (days: number) => request<SellerAnalytics>(`/seller/analytics?days=${days}`),

  orders: () => request<{ orders: Order[]; counts: Record<OrderBucket, number>; sla_hours: number }>("/seller/orders"),
  order: (refNo: string) => request<{ order: Order }>(`/seller/orders/${encodeURIComponent(refNo)}`),
  /** Seller-ships orders only; anything else answers 409 NOTMADE_SHIPS. */
  shipOrder: (refNo: string, body: TrackingInput) => post<{ order: Order }>(`/seller/orders/${encodeURIComponent(refNo)}/ship`, body),
  acceptOrder: (refNo: string) => post<{ order: Order }>(`/seller/orders/${encodeURIComponent(refNo)}/accept`),
  rejectOrder: (refNo: string, reason: RejectReason, details: string) =>
    post<{ order: Order }>(`/seller/orders/${encodeURIComponent(refNo)}/reject`, { reason, details }),
  markReady: (refNo: string, weightKg?: number) =>
    post<{ order: Order }>(`/seller/orders/${encodeURIComponent(refNo)}/ready`, weightKg ? { weight_kg: weightKg } : {}),
  dashboard: () => request<DashboardData>("/seller/dashboard"),
  deliveryTimeline: (scope: "open" | "all" = "open") =>
    request<{ rules: DeliveryRules; summary: { open: number; delayed: number; due_today: number }; orders: (Order & { delivery: DeliveryInfo })[] }>(`/seller/delivery-timeline?scope=${scope}`),
  /** Option value image → products bucket. Returns the URL to put in options[].values[].images. */
  uploadVariantImage: (file: File, productId?: string) => {
    const fd = new FormData();
    fd.append("image", file);
    if (productId) fd.append("product_id", productId);
    return post<{ url: string; image_url: string; image_jpg_url: string | null }>("/seller/products/variant-image", fd);
  },
  notifications: () => request<{ notifications: SellerNotification[]; unread_count?: number }>("/seller/notifications"),
  notificationsRead: () => post<{ seen_at: string }>("/seller/notifications/read"),
  payouts: () => request<PayoutsData>("/seller/payouts"),
  bankDetails: () => request<BankDetails>("/seller/bank-details"),
  saveBankDetails: (body: BankDetailsBody) => request<BankDetails>("/seller/bank-details", { method: "PUT", body: JSON.stringify(body) }),
  returns: () => request<{ returns: ReturnRequest[] }>("/seller/returns"),
  unboxingVideo: (refNo: string) =>
    request<{ video: UnboxingVideo | null }>(`/seller/orders/${encodeURIComponent(refNo)}/unboxing-video`),
  orderLabel: (refNo: string) =>
    post<{ waybill: string; courier?: string; label_url: string | null; label_pending: boolean; manual?: boolean }>(
      `/seller/orders/${encodeURIComponent(refNo)}/label`),
};

export const DOC_LABELS: Record<DocType, string> = {
  gst_certificate: "GST certificate",
  aadhaar_front: "Aadhaar (front)",
  aadhaar_back: "Aadhaar (back)",
  pan_card: "PAN card",
  trade_licence: "Trade licence",
  emirates_id_front: "Emirates ID (front)",
  emirates_id_back: "Emirates ID (back)",
  passport: "Passport",
  business_registration: "Business registration",
  national_id: "National ID",
  logo: "Brand logo",
};

/** What the seller keeps on a sale after commission, rounded to the smallest unit (paise / fils). */
export function netAfterCommission(price: number, commissionPct: number): number {
  return Math.round(price * (1 - commissionPct / 100) * 100) / 100;
}

/** Saves agreement text as a .txt download (plain text, no markdown markers). */
export function downloadAgreement(text: string, title: string, version: string): void {
  const safe = title.replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "NOTMADE-Agreement";
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${safe}-${version}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export function fmtDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

/** Date and time with the year, for records such as a signature. */
export function fmtTimestamp(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function fmtDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

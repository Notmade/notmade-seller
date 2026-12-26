// Seller FAQ (/faq). Every answer comes from seller-config, the markets config, the onboarding flow or
// the current seller agreements (in-v2, uae-local-v2). If a fact is not in one of those, leave the
// question out rather than guess.

import { OVERSEAS_COMMISSION_PCT, REGISTRATION_FEE } from "@/app/lib/open-terms";
import { AED } from "@/app/lib/currency";
import {
  COMMISSION_STATEMENT_INDIA, ENTITY_BY_COUNTRY, MAIN_SITE_URL, MIN_PRODUCTS, NOTICE_DAYS_INDIA, NOTICE_DAYS_UAE,
  RETURN_WINDOW_DAYS, TERMINATION_SETTLEMENT_DAYS, SETTLEMENT_DAYS_AFTER_DELIVERY as PAYOUT_DAYS, UAE_RATE_CHANGE_NOTICE_DAYS, UAE_SITE_URL,
} from "@/app/lib/seller-config";
import { getMarket } from "@/src/config/markets";

const host = (u: string) => u.replace(/^https?:\/\//, "");
const IN = getMarket("in");
const AE = getMarket("ae");

export const uaeRateSentence = () => "The UAE rate is shown in your UAE seller agreement before you sign.";

export type FaqItem = { q: string; a: string };
export type FaqGroup = { id: string; title: string; items: FaqItem[] };

export const SELLER_FAQ: FaqGroup[] = [
  {
    id: "start",
    title: "Getting started",
    items: [
      {
        q: "Who can sell on NOTMADE?",
        a: `Businesses and individual sellers from any country can register to sell across the UAE on ${host(UAE_SITE_URL)}. Businesses established in the UAE need a valid trade licence. Sellers on our India store, ${host(MAIN_SITE_URL)}, are based in India, with or without GST registration.`,
      },
      {
        q: "What can I sell?",
        a: "NOTMADE is a fashion and lifestyle marketplace. Every product must be genuine, legally compliant and match its photos and description. Selling counterfeit or prohibited products ends the agreement.",
      },
      {
        q: "How do I sign up?",
        a: "Enter your email and the one-time code we send. There is no password. Then add your business details, upload your documents and sign the seller agreement in the panel with a code sent to your email.",
      },
      {
        q: "How soon can I start selling?",
        a: "Your seller account is active as soon as you sign the agreement, and you can add products straight away. NOTMADE reviews each product before it goes live, and you can follow its status in your panel.",
      },
    ],
  },
  {
    id: "documents",
    title: "Documents",
    items: [
      {
        q: "I am outside the UAE. What documents do I need to sell there?",
        a: "The registration papers your country issues, such as a certificate of incorporation, business licence or tax registration, and a passport or national ID. If you sell as an individual, your ID is enough in most countries. You see the exact list for your country when you register.",
      },
      {
        q: "What documents do I need to sell on the India store?",
        a: "If you are GST registered, your GSTIN and GST certificate. If you are not, your PAN card and the front of your Aadhaar. You also add your business address and a bank account in your business name for settlements.",
      },
      {
        q: "What documents does a UAE-based seller need?",
        a: "Your trade licence, your Emirates ID or passport, your TRN if you are VAT registered, and the IBAN of your UAE bank account for settlements.",
      },
    ],
  },
  {
    id: "fees",
    title: "Fees and payouts",
    items: [
      {
        q: "What does it cost to sell on NOTMADE?",
        a: `In India: ${COMMISSION_STATEMENT_INDIA} There is no listing fee and no monthly fee. The commission is on the selling price of each delivered order, and your exact rate is in your agreement before you sign. In the UAE, NOTMADE takes a commission on the ${AED} selling price of each delivered order. ${uaeRateSentence()}`,
      },
      {
        q: "What commission do I pay if I am based outside the UAE?",
        a: `${OVERSEAS_COMMISSION_PCT}% on every category when you take care of shipping and customs. You can also ask Notmade to arrange the courier: the rate for that is shown when you register, before you choose.`,
      },
      {
        q: "Is there a registration fee?",
        a: `Businesses registered in the UAE pay none. Sellers from any other country pay USD ${REGISTRATION_FEE.usd} once. USD ${REGISTRATION_FEE.adsUsd} of it is spent on ads for your products. Our team contacts you to collect it, and you can finish registering without waiting. There is no registration fee on the India store.`,
      },
      {
        q: "What is deducted from my payout?",
        a: "In India: the commission, GST on the commission, TDS where it applies, and adjustments for returns, cancellations, refunds or chargebacks. In the UAE: the commission, VAT on the commission where it applies, and the same adjustments.",
      },
      {
        q: "When do I get paid?",
        a: `In India, within ${PAYOUT_DAYS} days of confirmed delivery, to the bank account on your profile. In the UAE, within ${PAYOUT_DAYS} days after the ${RETURN_WINDOW_DAYS}-day return window closes, by bank transfer to your UAE IBAN, or to your own bank account by SWIFT if you are based outside the UAE. You get a settlement statement for each payout.`,
      },
      {
        q: "Who sets the price?",
        a: `You do. NOTMADE does not set, mark up or change your selling price. UAE prices are set in ${AED} and must include VAT if you are VAT registered.`,
      },
      {
        q: "Can the commission rate change?",
        a: `In the UAE, NOTMADE gives at least ${UAE_RATE_CHANGE_NOTICE_DAYS} days' written notice, and orders placed before the change keep the rate recorded on the order. In India, NOTMADE gives reasonable notice of any material change to the commission structure.`,
      },
    ],
  },
  {
    id: "orders",
    title: "Orders, delivery and returns",
    items: [
      {
        q: "Do I have to accept every order?",
        a: "No. Every new order waits in your panel for you to accept or reject it. Accept it if you can fulfil it, reject it if you cannot.",
      },
      {
        q: "How does delivery work?",
        a: `In India, pack the order, mark it ready, print the AWB label from your panel and hand the parcel to the courier. ${IN.delivery}. In the UAE, pack the order and mark it ready, and our partner courier collects it. ${AE.delivery}.`,
      },
      {
        q: "Can customers pay cash on delivery?",
        a: "Yes. Cash on delivery is available to customers in India and in the UAE.",
      },
      {
        q: "How do returns work?",
        a: `Customers can raise a return within ${RETURN_WINDOW_DAYS} days of delivery, and only with an unboxing video. You can watch the video from the order in your panel. If the return is caused by a product defect, a wrong description or a seller error, the seller bears the cost. If it is caused by a platform error, or by transit damage in the UAE, NOTMADE bears it.`,
      },
    ],
  },
  {
    id: "listing",
    title: "Listing and invoices",
    items: [
      {
        q: "How do I list products?",
        a: `Once you have signed, add products in your panel: photos, your price, stock, and variants such as size or colour with photos for each option. In India you need at least ${MIN_PRODUCTS} products to go live.`,
      },
      {
        q: "Who issues the invoice to the customer?",
        a: "In India, you issue a GST-compliant invoice directly to the customer. In the UAE, if you are VAT registered, you issue VAT-compliant tax invoices as UAE law requires.",
      },
    ],
  },
  {
    id: "agreement",
    title: "Agreement",
    items: [
      {
        q: "Who is my contract with?",
        a: `Sellers on the India store contract with ${ENTITY_BY_COUNTRY.IN.name} in India, under the laws of India. Everyone who sells in the UAE contracts with ${ENTITY_BY_COUNTRY.AE.name}, under UAE law. You read and sign the agreement in your panel before your account is reviewed.`,
      },
      {
        q: "How do I stop selling?",
        a: `In India, either side can end the agreement with ${NOTICE_DAYS_INDIA} days' written notice, and pending settlements are paid within ${TERMINATION_SETTLEMENT_DAYS} days of it ending. In the UAE, you can stop selling with ${NOTICE_DAYS_UAE} days' written notice, and orders placed before then are fulfilled and settled as normal.`,
      },
    ],
  },
];

export const ALL_FAQ: FaqItem[] = SELLER_FAQ.flatMap((g) => g.items);

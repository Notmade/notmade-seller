// What a seller based outside the UAE is asked for, in the words of their own country. The backend stores the same
// fields for everyone (registration_number, tax_number, id_document_type and the business_registration, national_id,
// passport and pan_card uploads); only the labels change. UAE sellers have their own form: trade licence and Emirates ID.

import { getCountry } from "./countries";

export type BusinessType = "company" | "individual";

export interface CountryDocs {
  /** The registration paper a business uploads. */
  registration: string;
  registrationNumber: string;
  /** Tax number. Optional for a business, everywhere. */
  tax: string;
  nationalId: string;
}

const DEFAULT: CountryDocs = {
  registration: "Business registration certificate or trade licence", registrationNumber: "Business registration number",
  tax: "Tax number", nationalId: "National ID card",
};
const EU: Partial<CountryDocs> = { registration: "Company registration extract", registrationNumber: "Company registration number", tax: "VAT number" };
const CR: Partial<CountryDocs> = { registration: "Commercial registration (CR) certificate", registrationNumber: "CR number", tax: "VAT number" };

const BY_COUNTRY: Record<string, Partial<CountryDocs>> = {
  IN: { registration: "GST certificate", registrationNumber: "GSTIN", tax: "PAN", nationalId: "Aadhaar card" },
  PK: { registration: "SECP certificate or FBR NTN certificate", registrationNumber: "SECP or NTN number", tax: "Sales tax number (STRN)", nationalId: "CNIC" },
  BD: { registration: "Trade licence", registrationNumber: "Trade licence number", tax: "TIN or BIN", nationalId: "National ID (NID)" },
  LK: { registration: "Business registration certificate", registrationNumber: "BR number", tax: "TIN", nationalId: "National identity card (NIC)" },
  NP: { registration: "Company or firm registration certificate", tax: "PAN or VAT number", nationalId: "Citizenship certificate or national ID" },
  CN: { registration: "Business licence (营业执照)", registrationNumber: "Unified social credit code", nationalId: "Resident identity card" },
  HK: { registration: "Business registration certificate", registrationNumber: "Business registration number", nationalId: "Hong Kong identity card" },
  JP: { registration: "Certificate of registered matters (登記事項証明書)", registrationNumber: "Corporate number", nationalId: "Driving licence or residence card" },
  KR: { registration: "Business registration certificate (사업자등록증)", registrationNumber: "Business registration number", nationalId: "Resident registration card or driving licence" },
  SG: { registration: "ACRA business profile", registrationNumber: "UEN", tax: "GST registration number", nationalId: "NRIC or FIN card" },
  MY: { registration: "SSM registration certificate", registrationNumber: "SSM number", nationalId: "MyKad" },
  ID: { registration: "NIB certificate", registrationNumber: "NIB number", tax: "NPWP", nationalId: "KTP" },
  TH: { registration: "Company affidavit or commercial registration", registrationNumber: "Registration number", nationalId: "Thai national ID card" },
  VN: { registration: "Enterprise or household business registration certificate", registrationNumber: "Enterprise code", nationalId: "Citizen ID card (CCCD)" },
  PH: { registration: "SEC or DTI registration certificate", registrationNumber: "SEC or DTI number", tax: "TIN", nationalId: "PhilSys ID or driving licence" },
  TR: { registration: "Tax certificate (Vergi Levhası)", registrationNumber: "Tax number (VKN)", tax: "MERSIS number", nationalId: "Turkish ID card" },
  SA: { ...CR, nationalId: "National ID or Iqama" }, OM: { ...CR, nationalId: "Resident or national ID card" },
  BH: { ...CR, nationalId: "CPR card" }, QA: { ...CR, tax: "Tax number", nationalId: "Qatar ID" },
  KW: { registration: "Commercial licence", registrationNumber: "Commercial licence number", nationalId: "Civil ID" },
  JO: { registration: "Commercial registration certificate", registrationNumber: "Registration number" },
  LB: { registration: "Commercial register extract", registrationNumber: "Commercial register number" },
  EG: { registration: "Commercial register extract", registrationNumber: "Commercial register number", tax: "Tax card number" },
  MA: { registration: "Commercial register extract (Modèle J)", registrationNumber: "RC number", tax: "ICE", nationalId: "CNIE" },
  KE: { registration: "Certificate of incorporation or business registration", registrationNumber: "Registration number", tax: "KRA PIN" },
  NG: { registration: "CAC certificate", registrationNumber: "RC or BN number", tax: "TIN", nationalId: "National ID (NIN) or driving licence" },
  ZA: { registration: "CIPC registration certificate", registrationNumber: "CIPC registration number", nationalId: "South African ID" },
  ET: { registration: "Trade licence", registrationNumber: "Trade licence number", tax: "TIN" },
  GB: { registration: "Certificate of incorporation or HMRC registration letter", registrationNumber: "Company number or UTR", tax: "VAT number", nationalId: "Driving licence" },
  IE: { ...EU, registration: "Certificate of incorporation or business name", registrationNumber: "CRO number", nationalId: "Driving licence or passport card" },
  US: { registration: "Articles of incorporation or business licence", registrationNumber: "State registration or licence number", tax: "EIN", nationalId: "Driver’s licence or state ID" },
  CA: { registration: "Certificate of incorporation or business registration", registrationNumber: "Corporation or registration number", tax: "Business number (BN)", nationalId: "Driver’s licence or provincial ID" },
  AU: { registration: "ASIC certificate or ABN registration", registrationNumber: "ACN or ABN", tax: "ABN", nationalId: "Driver licence" },
  NZ: { registration: "Certificate of incorporation or NZBN record", registrationNumber: "NZBN", tax: "GST number", nationalId: "Driver licence" },
  DE: { ...EU, registration: "Handelsregister extract or Gewerbeanmeldung", nationalId: "Personalausweis" },
  AT: { ...EU, registration: "Firmenbuch extract or Gewerbe registration", nationalId: "Personalausweis" },
  FR: { ...EU, registration: "Kbis extract or INSEE registration", registrationNumber: "SIREN or SIRET", nationalId: "Carte nationale d’identité" },
  IT: { ...EU, registration: "Visura camerale", registrationNumber: "REA number", tax: "Partita IVA", nationalId: "Carta d’identità" },
  ES: { ...EU, registration: "Registro Mercantil extract or Alta de autónomo", registrationNumber: "NIF", nationalId: "DNI or NIE" },
  PT: { ...EU, registration: "Certidão permanente", registrationNumber: "NIPC", nationalId: "Cartão de cidadão" },
  NL: { ...EU, registration: "KVK extract", registrationNumber: "KVK number" },
  PL: { ...EU, registration: "KRS or CEIDG extract", registrationNumber: "KRS or REGON number", tax: "NIP" },
  ...Object.fromEntries(["BE", "BG", "CH", "CY", "CZ", "DK", "EE", "FI", "GR", "HR", "HU", "LT", "LU", "LV", "MT", "NO", "RO", "SE", "SI", "SK"].map((c) => [c, EU])),
  BR: { registration: "CNPJ registration card", registrationNumber: "CNPJ", tax: "State registration (IE)", nationalId: "RG, CIN or CNH" },
  MX: { registration: "Constancia de Situación Fiscal", registrationNumber: "RFC", tax: "Tax number", nationalId: "INE" },
};

export const docsFor = (code: string | null | undefined): CountryDocs => ({ ...DEFAULT, ...BY_COUNTRY[String(code ?? "").toUpperCase()] });

/** Label of an uploaded document for a seller based outside the UAE. Null: the general label fits. */
export function countryDocLabel(docType: string, code: string | null | undefined): string | null {
  if (!code || code === "AE" || !getCountry(code)) return null;
  if (docType === "business_registration") return docsFor(code).registration;
  if (docType === "national_id") return docsFor(code).nationalId;
  return null;
}

/** An individual in India is identified by PAN as well as an ID; everyone else by the ID alone. */
export const needsPan = (code: string, type: "" | BusinessType) => code === "IN" && type === "individual";

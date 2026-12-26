// @vitest-environment jsdom
// Registering from outside the UAE: the country list, the papers of that country, and what is sent to the backend.
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BankDetailsCard } from "@/app/components/BankDetails";
import CountryPicker from "@/app/components/CountryPicker";
import { CountryBadge, SignupCountriesProvider } from "@/app/components/market";
import { COUNTRIES, INDIA_STORE, loadChosenCountry, saveChosenCountry, searchCountries } from "@/app/lib/countries";
import { docsFor } from "@/app/lib/country-docs";
import { api, ApiError, type Seller } from "@/app/lib/seller-api";
import LoginPage from "@/app/login/page";
import OnboardingPage from "@/app/onboarding/page";

const nav = vi.hoisted(() => ({ query: "", seller: null as unknown }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), prefetch: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/onboarding",
  useSearchParams: () => new URLSearchParams(nav.query),
}));
vi.mock("@/app/lib/useSeller", () => ({
  useSeller: () => ({ state: { status: "ready", seller: nav.seller }, reload: vi.fn(), signOut: vi.fn() }),
}));

const wrap = (ui: React.ReactNode) => render(<SignupCountriesProvider countries={["IN", "AE"]}>{ui}</SignupCountriesProvider>);
const type = (id: string, value: string) => fireEvent.change(document.getElementById(id)!, { target: { value } });
const save = () => fireEvent.click(screen.getByRole("button", { name: /Save & continue/ }));

function common() {
  for (const [id, v] of [["legal_name", "Lahore Crafts"], ["business_name", "Lahore Crafts"], ["contact_name", "Sana"], ["phone", "0300 1234567"], ["address_line", "1 Mall Road"], ["city", "Lahore"]]) type(id, v);
}

beforeEach(() => { nav.query = ""; nav.seller = null; localStorage.clear(); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("country list", () => {
  it("finds a country by name, everyday name, code or dialling code", () => {
    const first = (q: string) => searchCountries(q)[0]?.code;
    expect([first("pak"), first("uk"), first("dubai"), first("turkey"), first("usa"), first("+92"), first("cote"), first("united k")]).toEqual(["PK", "GB", "AE", "TR", "US", "PK", "CI", "GB"]);
    expect(searchCountries("zzzz")).toEqual([]);
    expect(searchCountries("")).toHaveLength(COUNTRIES.length);
    for (const c of COUNTRIES) expect(c.dial, c.code).toMatch(/^\d{1,3}$/);
  });

  it("picks the first match on Enter", () => {
    const onPick = vi.fn();
    render(<CountryPicker onPick={onPick} />);
    const box = screen.getByLabelText("Search your country");
    fireEvent.keyDown(box, { key: "Enter" });
    expect(onPick).not.toHaveBeenCalled();
    fireEvent.change(box, { target: { value: "bangla" } });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(onPick).toHaveBeenCalledWith("BD");
  });
});

describe("login", () => {
  it("asks the country before the email, and keeps it for the next page", () => {
    nav.query = "market=ae&apply=1";
    wrap(<LoginPage />);
    expect(screen.queryByLabelText("Work email")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Pakistan" }));
    expect(screen.getByLabelText("Work email")).toBeTruthy();
    expect(loadChosenCountry()).toBe("PK");
    fireEvent.click(screen.getByRole("button", { name: "Change" }));
    expect(screen.queryByLabelText("Work email")).toBeNull();
  });

  it("skips the question when the landing page already asked, and ignores a made-up code", () => {
    nav.query = "market=ae&apply=1&from=KE";
    wrap(<LoginPage />);
    expect(screen.getByLabelText("Work email")).toBeTruthy();
    expect(loadChosenCountry()).toBe("KE");
    cleanup();
    nav.query = "market=ae&apply=1&from=ZZ";
    wrap(<LoginPage />);
    expect(screen.queryByLabelText("Work email")).toBeNull();
  });

  it("keeps the India store link working as before", () => {
    nav.query = "market=in&apply=1";
    wrap(<LoginPage />);
    expect(screen.getByLabelText("Work email")).toBeTruthy();
    expect(loadChosenCountry()).toBe(INDIA_STORE);
    cleanup();
    wrap(<OnboardingPage />);
    expect(screen.getByLabelText("Yes, I have a GSTIN")).toBeTruthy();
  });
});

describe("details", () => {
  it("asks a business in Pakistan for its own papers and sends them", async () => {
    saveChosenCountry("PK");
    const signup = vi.spyOn(api, "signup").mockRejectedValue(new ApiError(400, "stop here", {}));
    wrap(<OnboardingPage />);
    expect(screen.getByRole("radiogroup", { name: /reach the UAE/ }).textContent).toMatch(/25%I take care of shipping and customs[\s\S]*35%Notmade takes care of the courier/);
    expect(document.getElementById("trade_licence_number")).toBeNull();
    common();
    save();
    expect(signup).not.toHaveBeenCalled();
    fireEvent.click(screen.getByLabelText(/As a registered business/));
    type("registration_number", "1234567-8");
    fireEvent.click(screen.getByLabelText("CNIC"));
    save();
    expect(signup).not.toHaveBeenCalled();
    expect(screen.getByText("Choose how your products will reach the UAE.")).toBeTruthy();
    fireEvent.click(screen.getByLabelText(/Notmade takes care of the courier/));
    save();
    await waitFor(() => expect(signup).toHaveBeenCalled());
    expect(signup.mock.calls[0][0]).toMatchObject({ seller_country: "AE", business_country: "PK", business_type: "company", registration_number: "1234567-8", id_document_type: "national_id", phone: "+923001234567", default_fulfilment_mode: "notmade_ships" });
    for (const k of ["trade_licence_number", "iban", "emirate", "gstin"]) expect(signup.mock.calls[0][0]).not.toHaveProperty(k);
  });

  it("asks India for a GSTIN, or PAN for an individual", async () => {
    saveChosenCountry("IN");
    const signup = vi.spyOn(api, "signup").mockRejectedValue(new ApiError(400, "stop here", {}));
    wrap(<OnboardingPage />);
    common();
    fireEvent.click(screen.getByLabelText(/As a registered business/));
    type("registration_number", "ABC");
    fireEvent.click(screen.getByLabelText("Passport"));
    save();
    expect(screen.getByText("Enter a valid 15-character GSTIN.")).toBeTruthy();
    fireEvent.click(screen.getByLabelText(/As an individual/));
    save();
    expect(screen.getByText(/Enter a valid PAN/)).toBeTruthy();
    type("tax_number", "abcde1234f");
    fireEvent.click(screen.getByLabelText(/I take care of shipping and customs/));
    save();
    await waitFor(() => expect(signup).toHaveBeenCalled());
    expect(signup.mock.calls[0][0]).toMatchObject({ seller_country: "AE", business_country: "IN", business_type: "individual", default_fulfilment_mode: "seller_ships", tax_number: "ABCDE1234F", registration_number: "" });
  });

  it("names the documents as the country does, and says who collects the fee without blocking", async () => {
    nav.seller = { id: "s", email: "a@b.pk", seller_country: "AE", business_country: "PK", onboarding_status: "pending_agreement" } as Seller;
    vi.spyOn(api, "onboardingStatus").mockResolvedValue({ next_step: "documents", onboarding_status: "pending_agreement", registration_fee_status: "pending",
      required_documents: ["business_registration", "national_id"], uploaded_documents: ["business_registration", "national_id"], missing_documents: [] } as never);
    wrap(<OnboardingPage />);
    expect(await screen.findByText(/SECP certificate or FBR NTN certificate/)).toBeTruthy();
    expect(screen.getByText(/CNIC/)).toBeTruthy();
    expect(screen.getByRole("note").textContent).toMatch(/USD 35.*USD 20 of it goes into ads.*Our team will contact you/);
    expect((screen.getByRole("button", { name: /Continue to agreement/ }) as HTMLButtonElement).disabled).toBe(false);
  });

  it("has wording for every country", () => {
    for (const c of COUNTRIES) for (const v of Object.values(docsFor(c.code))) expect(v, c.code).toBeTruthy();
    expect(docsFor("GB").registrationNumber).toBe("Company number or UTR");
    expect(docsFor("SE").tax).toBe("VAT number");
  });
});

describe("after registration", () => {
  it("shows the seller's own country, and nothing new for a UAE seller", () => {
    const { container, rerender } = render(<CountryBadge country="AE" basedIn="KE" />);
    expect(container.textContent).toBe("Kenya · AED");
    rerender(<CountryBadge country="AE" basedIn={null} />);
    expect(container.textContent).toBe("UAE · AED");
  });

  it("takes a foreign bank account by SWIFT", async () => {
    vi.spyOn(api, "bankDetails").mockResolvedValue({ country: "AE", overseas: true, complete: false, bank: { account_holder_name: null, bank_name: null } });
    const put = vi.spyOn(api, "saveBankDetails").mockResolvedValue({ country: "AE", overseas: true, complete: true, bank: { account_holder_name: "A", bank_name: "HBL", account_number: "•••• 6702", swift: "HABBPKKA" } });
    render(<BankDetailsCard country="AE" />);
    fireEvent.click(await screen.findByRole("button", { name: "Add bank details" }));
    fireEvent.click(screen.getByRole("button", { name: "Save bank details" }));
    expect(screen.getByText(/SWIFT code of your bank/)).toBeTruthy();
    type("bank-account", "PK36 SCBL 0000 0011 2345 6702"); type("bank-swift", "habbpkka"); type("bank-holder", "Lahore Crafts"); type("bank-name", "HBL");
    fireEvent.click(screen.getByRole("button", { name: "Save bank details" }));
    await waitFor(() => expect(put).toHaveBeenCalledWith({ account_holder_name: "Lahore Crafts", bank_name: "HBL", account_number: "PK36SCBL0000001123456702", swift: "HABBPKKA" }));
    expect(await screen.findByText("HABBPKKA")).toBeTruthy();
  });
});

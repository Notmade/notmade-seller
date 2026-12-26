// Every country a seller can register from: ISO code, name, dialling code. The backend checks the same codes
// (notmade-backend src/lib/seller-origin.js). Flags are in public/flags, one SVG per code (country-flag-icons, MIT).
// Names are written out, not read from Intl, so the server and every browser render the same list.

export interface Country { code: string; name: string; dial: string }

const LIST = `
AF|Afghanistan|93
AX|Åland Islands|358
AL|Albania|355
DZ|Algeria|213
AS|American Samoa|1
AD|Andorra|376
AO|Angola|244
AI|Anguilla|1
AG|Antigua & Barbuda|1
AR|Argentina|54
AM|Armenia|374
AW|Aruba|297
AU|Australia|61
AT|Austria|43
AZ|Azerbaijan|994
BS|Bahamas|1
BH|Bahrain|973
BD|Bangladesh|880
BB|Barbados|1
BY|Belarus|375
BE|Belgium|32
BZ|Belize|501
BJ|Benin|229
BM|Bermuda|1
BT|Bhutan|975
BO|Bolivia|591
BA|Bosnia & Herzegovina|387
BW|Botswana|267
BR|Brazil|55
VG|British Virgin Islands|1
BN|Brunei|673
BG|Bulgaria|359
BF|Burkina Faso|226
BI|Burundi|257
KH|Cambodia|855
CM|Cameroon|237
CA|Canada|1
CV|Cape Verde|238
BQ|Caribbean Netherlands|599
KY|Cayman Islands|1
CF|Central African Republic|236
TD|Chad|235
CL|Chile|56
CN|China|86
CX|Christmas Island|61
CC|Cocos (Keeling) Islands|61
CO|Colombia|57
KM|Comoros|269
CG|Congo (Brazzaville)|242
CD|Congo (Kinshasa)|243
CK|Cook Islands|682
CR|Costa Rica|506
CI|Côte d’Ivoire|225
HR|Croatia|385
CU|Cuba|53
CW|Curaçao|599
CY|Cyprus|357
CZ|Czechia|420
DK|Denmark|45
DJ|Djibouti|253
DM|Dominica|1
DO|Dominican Republic|1
EC|Ecuador|593
EG|Egypt|20
SV|El Salvador|503
GQ|Equatorial Guinea|240
ER|Eritrea|291
EE|Estonia|372
SZ|Eswatini|268
ET|Ethiopia|251
FK|Falkland Islands|500
FO|Faroe Islands|298
FJ|Fiji|679
FI|Finland|358
FR|France|33
GF|French Guiana|594
PF|French Polynesia|689
GA|Gabon|241
GM|Gambia|220
GE|Georgia|995
DE|Germany|49
GH|Ghana|233
GI|Gibraltar|350
GR|Greece|30
GL|Greenland|299
GD|Grenada|1
GP|Guadeloupe|590
GU|Guam|1
GT|Guatemala|502
GG|Guernsey|44
GN|Guinea|224
GW|Guinea-Bissau|245
GY|Guyana|592
HT|Haiti|509
HN|Honduras|504
HK|Hong Kong|852
HU|Hungary|36
IS|Iceland|354
IN|India|91
ID|Indonesia|62
IR|Iran|98
IQ|Iraq|964
IE|Ireland|353
IM|Isle of Man|44
IL|Israel|972
IT|Italy|39
JM|Jamaica|1
JP|Japan|81
JE|Jersey|44
JO|Jordan|962
KZ|Kazakhstan|7
KE|Kenya|254
KI|Kiribati|686
XK|Kosovo|383
KW|Kuwait|965
KG|Kyrgyzstan|996
LA|Laos|856
LV|Latvia|371
LB|Lebanon|961
LS|Lesotho|266
LR|Liberia|231
LY|Libya|218
LI|Liechtenstein|423
LT|Lithuania|370
LU|Luxembourg|352
MO|Macao|853
MG|Madagascar|261
MW|Malawi|265
MY|Malaysia|60
MV|Maldives|960
ML|Mali|223
MT|Malta|356
MH|Marshall Islands|692
MQ|Martinique|596
MR|Mauritania|222
MU|Mauritius|230
YT|Mayotte|262
MX|Mexico|52
FM|Micronesia|691
MD|Moldova|373
MC|Monaco|377
MN|Mongolia|976
ME|Montenegro|382
MS|Montserrat|1
MA|Morocco|212
MZ|Mozambique|258
MM|Myanmar|95
NA|Namibia|264
NR|Nauru|674
NP|Nepal|977
NL|Netherlands|31
NC|New Caledonia|687
NZ|New Zealand|64
NI|Nicaragua|505
NE|Niger|227
NG|Nigeria|234
NU|Niue|683
NF|Norfolk Island|672
MK|North Macedonia|389
MP|Northern Mariana Islands|1
NO|Norway|47
OM|Oman|968
PK|Pakistan|92
PW|Palau|680
PS|Palestine|970
PA|Panama|507
PG|Papua New Guinea|675
PY|Paraguay|595
PE|Peru|51
PH|Philippines|63
PL|Poland|48
PT|Portugal|351
PR|Puerto Rico|1
QA|Qatar|974
RE|Réunion|262
RO|Romania|40
RU|Russia|7
RW|Rwanda|250
WS|Samoa|685
SM|San Marino|378
ST|São Tomé & Príncipe|239
SA|Saudi Arabia|966
SN|Senegal|221
RS|Serbia|381
SC|Seychelles|248
SL|Sierra Leone|232
SG|Singapore|65
SX|Sint Maarten|1
SK|Slovakia|421
SI|Slovenia|386
SB|Solomon Islands|677
SO|Somalia|252
ZA|South Africa|27
KR|South Korea|82
SS|South Sudan|211
ES|Spain|34
LK|Sri Lanka|94
BL|St. Barthélemy|590
SH|St. Helena|290
KN|St. Kitts & Nevis|1
LC|St. Lucia|1
MF|St. Martin|590
PM|St. Pierre & Miquelon|508
VC|St. Vincent & Grenadines|1
SD|Sudan|249
SR|Suriname|597
SJ|Svalbard & Jan Mayen|47
SE|Sweden|46
CH|Switzerland|41
SY|Syria|963
TW|Taiwan|886
TJ|Tajikistan|992
TZ|Tanzania|255
TH|Thailand|66
TL|Timor-Leste|670
TG|Togo|228
TK|Tokelau|690
TO|Tonga|676
TT|Trinidad & Tobago|1
TN|Tunisia|216
TR|Türkiye|90
TM|Turkmenistan|993
TC|Turks & Caicos Islands|1
TV|Tuvalu|688
VI|U.S. Virgin Islands|1
UG|Uganda|256
UA|Ukraine|380
AE|United Arab Emirates|971
GB|United Kingdom|44
US|United States|1
UY|Uruguay|598
UZ|Uzbekistan|998
VU|Vanuatu|678
VA|Vatican City|39
VE|Venezuela|58
VN|Vietnam|84
WF|Wallis & Futuna|681
EH|Western Sahara|212
YE|Yemen|967
ZM|Zambia|260
ZW|Zimbabwe|263
`;

export const COUNTRIES: Country[] = LIST.trim().split("\n").map((l) => {
  const [code, name, dial] = l.split("|");
  return { code, name, dial };
});

const BY_CODE = new Map(COUNTRIES.map((c) => [c.code, c]));

export const getCountry = (code: string | null | undefined): Country | undefined => BY_CODE.get(String(code ?? "").toUpperCase());

/** Shown above the full list so the usual choices take one tap. */
export const QUICK_PICKS = ["CN", "IN", "PK", "SA", "TR", "AE", "GB", "US"];

/** Other names people type. */
const ALIASES: Record<string, string> = {
  AE: "uae emirates dubai abu dhabi", GB: "uk england scotland wales britain", US: "usa america states", SA: "ksa", TR: "turkey", KR: "korea",
  CZ: "czech republic", NL: "holland", CI: "ivory coast", MM: "burma", CD: "drc", IN: "bharat", CH: "swiss", SZ: "swaziland", MK: "macedonia",
};

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Countries matching what was typed: a name, another common name, an ISO code or a dialling code. */
export function searchCountries(query: string): Country[] {
  const q = plain(query.trim());
  if (!q) return COUNTRIES;
  const dial = q.replace(/^\+|^00/, "");
  if (/^\d+$/.test(dial)) return COUNTRIES.filter((c) => c.dial.startsWith(dial));
  const words = (c: Country) => `${plain(c.name)} ${ALIASES[c.code] ?? ""}`.split(/[\s()-]+/);
  // "uk" and "usa" mean one country, so a short name typed in full comes before names that start with it
  const exact = COUNTRIES.filter((c) => (ALIASES[c.code] ?? "").split(" ").includes(q));
  const starts = [...exact, ...COUNTRIES.filter((c) => !exact.includes(c) && plain(c.name).startsWith(q))];
  return [...starts, ...COUNTRIES.filter((c) => !starts.includes(c)
    && (c.code.toLowerCase() === q || words(c).some((w) => w.startsWith(q)) || `${plain(c.name)} ${ALIASES[c.code] ?? ""}`.includes(q)))];
}

// ── The country chosen while registering ─────────────────────────────────────

const KEY = "nm_seller_from";
/** The separate India store, reached only through its own link (/login?market=in&apply=1). */
export const INDIA_STORE = "store:in";

export function saveChosenCountry(code: string): void {
  try { localStorage.setItem(KEY, code); } catch { /* storage blocked: onboarding asks again */ }
}

/** An ISO code, INDIA_STORE, or "" when nothing was chosen in this browser. */
export function loadChosenCountry(): string {
  try {
    const v = localStorage.getItem(KEY) ?? "";
    return v === INDIA_STORE || getCountry(v) ? v : "";
  } catch { return ""; }
}

export function clearChosenCountry(): void {
  try { localStorage.removeItem(KEY); } catch { /* storage blocked */ }
}

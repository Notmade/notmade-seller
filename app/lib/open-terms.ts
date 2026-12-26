// Terms for sellers registering from any country. On its own because the landing content and seller-config import each other.

/** One rate on every category for a seller based outside the UAE. Set on the account at sign-up by the backend (seller-origin.js). */
export const OVERSEAS_COMMISSION_PCT = 25;

/** Paid once at registration. Collected by the team, so nothing in the sign-up waits for it. */
export const REGISTRATION_FEE = { usd: 35, adsUsd: 20 } as const;

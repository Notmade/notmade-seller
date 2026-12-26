// Terms for sellers registering from any country. On its own because the landing content and seller-config import each other.

/**
 * One rate on every category for a seller based outside the UAE, by who takes care of shipping and customs. The backend
 * sets it from the seller's answer (seller-origin.js). Public pages state only the first, always with what it covers;
 * both are shown where the seller chooses, during registration.
 */
export const OVERSEAS_COMMISSION = { seller_ships: 25, notmade_ships: 35 } as const;
export const OVERSEAS_COMMISSION_PCT = OVERSEAS_COMMISSION.seller_ships;

/** Paid once at registration by sellers based outside the UAE. UAE-based sellers pay no fee. Collected by the team, so nothing in the sign-up waits for it. */
export const REGISTRATION_FEE = { usd: 35, adsUsd: 20 } as const;

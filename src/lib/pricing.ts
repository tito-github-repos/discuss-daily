// Safe to import from both server and client code (no database or Node imports here).
// Change a price here and every page, button and email follows.
export const SITTING_ENABLED = false; 

// export const MEMBERSHIP_AMOUNT_PAISE = 365000; // ₹3650 per year
export const MEMBERSHIP_AMOUNT_PAISE = 100; // ₹1 per year (for testing)

// TODO: confirm the single-sitting price with Kani Sir before going live.
// It was ₹3650 when the sitting option was first discussed.
export const SITTING_AMOUNT_PAISE = 365000;

export const rupees = (paise: number) => `₹${paise / 100}`;

export const MEMBERSHIP_FEE_TEXT = rupees(MEMBERSHIP_AMOUNT_PAISE); // "₹3650"
export const SITTING_FEE_TEXT = rupees(SITTING_AMOUNT_PAISE);
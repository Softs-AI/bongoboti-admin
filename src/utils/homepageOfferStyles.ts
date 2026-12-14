/**
 * The presentation options an admin can pick for a homepage offer section.
 *
 * Mirrors `Utils/homepageOfferStyles.ts` in the backend, which enforces these
 * same slugs as schema enums — keep the two lists in step. The storefront maps
 * each slug onto a CSS class of its own.
 */

export const TITLE_ANIMATION_OPTIONS = [
  { value: "none", label: "None" },
  { value: "fade-in", label: "Fade in" },
  { value: "slide-up", label: "Slide up" },
  { value: "zoom-in", label: "Zoom in" },
  { value: "bounce", label: "Bounce (looping)" },
  { value: "pulse", label: "Pulse (looping)" },
  { value: "shine", label: "Shine — uses its own gradient, ignores title colour" },
];

export const NAVBAR_ANIMATION_OPTIONS = [
  { value: "none", label: "None" },
  { value: "pulse", label: "Pulse" },
  { value: "bounce", label: "Bounce" },
  { value: "blink", label: "Blink" },
  { value: "glow", label: "Glow" },
  { value: "shine", label: "Shine sweep" },
];

export const SEE_ALL_POSITION_OPTIONS = [
  { value: "right", label: "Right — beside the countdown / title" },
  { value: "bottom", label: "Bottom — centred under the products" },
];

export const CONTENT_ALIGNMENT_OPTIONS = [
  { value: "left", label: "Left" },
  { value: "center", label: "Center" },
];

/** How many products the storefront homepage renders per offer section. */
export const HOMEPAGE_OFFER_PRODUCT_LIMIT = 10;

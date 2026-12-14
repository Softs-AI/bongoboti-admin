/**
 * Icon keys a landing page's stats and benefits can use. The storefront maps
 * each key to an icon in `LandingPageDesignEight/landingIcons.tsx` — keep the
 * two lists in step.
 */
export const LANDING_ICON_OPTIONS = [
  { value: "star", label: "★ Star" },
  { value: "users", label: "Customers" },
  { value: "shield", label: "Shield / authentic" },
  { value: "leaf", label: "Leaf / natural" },
  { value: "droplet", label: "Droplet / hydration" },
  { value: "sparkle", label: "Sparkle / glow" },
  { value: "zap", label: "Fast / effective" },
  { value: "feather", label: "Gentle / light" },
  { value: "heart", label: "Heart / care" },
  { value: "sun", label: "Sun / protection" },
  { value: "flask", label: "Science / formula" },
  { value: "no-harm", label: "No harmful chemicals" },
  { value: "award", label: "Award / quality" },
  { value: "check", label: "Check" },
  { value: "smile", label: "Smile / happy" },
  { value: "truck", label: "Delivery" },
  { value: "thumbs-up", label: "Recommended" },
];

export const LANDING_ICON_KEYS = LANDING_ICON_OPTIONS.map((o) => o.value);

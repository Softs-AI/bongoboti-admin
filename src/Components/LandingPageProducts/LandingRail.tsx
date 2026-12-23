import { SectionNav } from "@/Components/SettingsUI/SettingsUI";
import { formatTaka, Thumb } from "@/Components/ui";
import { LandingPageContent } from "@/Types/LandingPageProductsTypes";
import { ReactNode } from "react";
import { FiCheck } from "react-icons/fi";
import { EMPTY_CONTENT, PickedProduct } from "./landingContent";
import { LANDING_SECTIONS, LandingSectionId } from "./landingSections";

interface Props {
  product: PickedProduct | null;
  title: string;
  slug: string;
  punchLine: string;
  imageUrl: string;
  content: LandingPageContent;
  faqCount: number;
}

const DONE = (
  <FiCheck
    role="img"
    aria-label="Complete"
    className="size-3.5 text-emerald-700"
  />
);

const note = (text: ReactNode) => (
  <span className="text-xs font-normal text-gray-500 tabular-nums">{text}</span>
);

/** The first screen as entered so far, and the sections with what they hold. */
const LandingRail = (props: Props) => {
  const { product, title, slug, content, faqCount } = props;

  const heroLeft = [title, slug].filter((value) => !value.trim()).length;
  const count = (items: unknown[] | number) => {
    const total = typeof items === "number" ? items : items.length;
    return note(total || "Empty");
  };
  const filled = (isFilled: boolean) => (isFilled ? DONE : note("Empty"));

  const asides: Partial<Record<LandingSectionId, ReactNode>> = {
    product: product ? DONE : note("Required"),
    hero: heroLeft ? note(`${heroLeft} left`) : DONE,
    "top-bar": count(content.announcements.length + content.stats.length),
    problems: count(content.problems),
    benefits: count(content.benefits),
    ingredients: count(content.ingredients),
    "before-after": filled(Boolean(content.beforeImage && content.afterImage)),
    reviews: count(content.testimonials),
    offer: filled(
      Boolean(
        content.showcaseImage ||
          content.showcaseSubtitle ||
          content.guaranteeTitle ||
          content.guaranteeText,
      ),
    ),
    faq: count(faqCount),
  };

  return (
    <aside className="sticky -top-4 z-20 -mx-4 min-w-0 border-b border-line bg-canvas px-4 py-2 lg:-top-6 lg:-mx-6 lg:px-6 xl:top-0 xl:z-auto xl:order-last xl:mx-0 xl:flex xl:flex-col xl:gap-5 xl:border-0 xl:p-0">
      <Preview {...props} />
      <div className="xl:rounded-lg xl:border xl:border-line xl:bg-surface xl:p-2 xl:shadow-panel">
        <SectionNav sections={LANDING_SECTIONS} asides={asides} />
      </div>
    </aside>
  );
};

export default LandingRail;

const Preview = ({ product, title, punchLine, imageUrl, content }: Props) => {
  // The page's own colour, chosen in the Design section.
  const accent = content.accentColor || EMPTY_CONTENT.accentColor;
  return (
    <section
      aria-label="Preview"
      className="hidden overflow-hidden rounded-lg border border-line bg-surface shadow-panel xl:block"
    >
      <p
        className="min-h-6 truncate px-3 py-1 text-center text-xs text-white"
        style={{ background: accent }}
      >
        {content.announcements.find((line) => line.trim())}
      </p>
      <div className="flex gap-4 p-3">
        <Thumb
          src={imageUrl || product?.mainImageUrl}
          className="aspect-3/4 w-24 self-start rounded-md"
        />
        <div className="flex min-w-0 flex-1 flex-col items-start">
          {content.heroBadge ? (
            <p
              className="max-w-full truncate text-xs font-medium"
              style={{ color: accent }}
            >
              {content.heroBadge}
            </p>
          ) : null}
          <p
            className={`line-clamp-2 text-sm font-medium wrap-anywhere ${
              title ? "text-gray-900" : "text-gray-500"
            }`}
          >
            {title || "Page title"}
          </p>
          {punchLine ? (
            <p className="mt-0.5 line-clamp-2 text-xs wrap-anywhere text-gray-500">
              {punchLine}
            </p>
          ) : null}
          {product ? (
            <p className="mt-1 text-sm font-semibold text-gray-900 tabular-nums">
              {formatTaka(product.discountPrice || product.price, 2)}
            </p>
          ) : null}
          <p
            className="mt-auto max-w-full truncate rounded-md px-3 py-1.5 text-xs font-medium text-white"
            style={{ background: accent }}
          >
            {content.ctaLabel || "এখনই অর্ডার করুন"}
          </p>
        </div>
      </div>
    </section>
  );
};

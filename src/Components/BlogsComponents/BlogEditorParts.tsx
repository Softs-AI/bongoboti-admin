import { getAdminProductListApi } from "@/services/adminProductsServices";
import type { BlogFaq, BlogLinkedProduct } from "@/services/adminBlogServices";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiChevronDown,
  FiChevronUp,
  FiPlus,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import { TagField } from "../SettingsUI/SettingsUI";
import {
  Button,
  CellMain,
  Combobox,
  IconButton,
  TextAreaField,
  TextField,
  formatTaka,
} from "../ui";

/* Small building blocks used by the blog editor. */

const swap = <T,>(items: T[], index: number, direction: -1 | 1) => {
  const target = index + direction;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
};

/** Move up, move down and remove for one entry of an ordered list. */
const EntryTools = <T,>({
  items,
  index,
  name,
  onChange,
}: {
  items: T[];
  index: number;
  /** e.g. "takeaway 2". */
  name: string;
  onChange: (items: T[]) => void;
}) => (
  <div className="flex shrink-0 items-center">
    <IconButton
      label={`Move ${name} up`}
      disabled={index === 0}
      onClick={() => onChange(swap(items, index, -1))}
    >
      <FiChevronUp aria-hidden className="size-4" />
    </IconButton>
    <IconButton
      label={`Move ${name} down`}
      disabled={index === items.length - 1}
      onClick={() => onChange(swap(items, index, 1))}
    >
      <FiChevronDown aria-hidden className="size-4" />
    </IconButton>
    <IconButton
      label={`Remove ${name}`}
      tone="danger"
      onClick={() => onChange(items.filter((_, i) => i !== index))}
    >
      <FiTrash2 aria-hidden className="size-3.5" />
    </IconButton>
  </div>
);

/* ------------------------------------------------------------------ tags */

/** Tags of up to 40 characters; the same tag in another case counts as one. */
export const TagInput = ({
  label,
  value,
  onChange,
  max = 10,
  placeholder,
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  max?: number;
  placeholder?: string;
}) => (
  <TagField
    label={label}
    labelAside={`${value.length}/${max}`}
    helper="Separate with Enter or a comma."
    values={value}
    placeholder={placeholder}
    onChange={(tags) => {
      const next: string[] = [];
      for (const raw of tags) {
        const tag = raw.trim().replace(/\s+/g, " ").slice(0, 40);
        const known = next.some(
          (entry) => entry.toLowerCase() === tag.toLowerCase(),
        );
        if (tag && !known && next.length < max) next.push(tag);
      }
      onChange(next);
    }}
  />
);

/* -------------------------------------------------------- key takeaways */

export const TakeawaysEditor = ({
  value,
  onChange,
  max = 8,
}: {
  value: string[];
  onChange: (value: string[]) => void;
  max?: number;
}) => {
  const [draft, setDraft] = useState("");
  const add = () => {
    const text = draft.trim();
    if (!text || value.length >= max) return;
    onChange([...value, text.slice(0, 300)]);
    setDraft("");
  };

  return (
    <div className="space-y-3">
      {value.length ? (
        <ol className="m-0 grid list-none grid-cols-1 gap-2">
          {value.map((point, index) => (
            <li key={index} className="m-0 flex items-center gap-2">
              <span className="w-5 shrink-0 text-right text-xs text-gray-500 tabular-nums">
                {index + 1}
              </span>
              <TextField
                className="flex-1"
                aria-label={`Takeaway ${index + 1}`}
                maxLength={300}
                value={point}
                onChange={(e) =>
                  onChange(
                    value.map((p, i) => (i === index ? e.target.value : p)),
                  )
                }
              />
              <EntryTools
                items={value}
                index={index}
                name={`takeaway ${index + 1}`}
                onChange={onChange}
              />
            </li>
          ))}
        </ol>
      ) : null}
      {value.length < max ? (
        <div className="flex gap-2">
          <TextField
            className="flex-1"
            aria-label="New takeaway"
            maxLength={300}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
            }}
            placeholder="e.g. Store your saree folded in a soft cotton cloth"
          />
          <Button icon={<FiPlus />} onClick={add} disabled={!draft.trim()}>
            Add
          </Button>
        </div>
      ) : (
        <p className="text-xs text-gray-500">Maximum of {max} takeaways.</p>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ FAQs */

export const FaqEditor = ({
  value,
  onChange,
  max = 20,
}: {
  value: BlogFaq[];
  onChange: (value: BlogFaq[]) => void;
  max?: number;
}) => {
  const update = (index: number, patch: Partial<BlogFaq>) =>
    onChange(value.map((faq, i) => (i === index ? { ...faq, ...patch } : faq)));

  return (
    <div className="space-y-5">
      {value.map((faq, index) => {
        const incomplete = !faq.question.trim() || !faq.answer.trim();
        return (
          <div key={index} className="border-b border-line pb-5">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-xs font-medium text-gray-700">
                Question {index + 1}
              </span>
              <EntryTools
                items={value}
                index={index}
                name={`question ${index + 1}`}
                onChange={onChange}
              />
            </div>
            <TextField
              aria-label={`Question ${index + 1}`}
              inputClassName="font-medium"
              maxLength={300}
              value={faq.question}
              onChange={(e) => update(index, { question: e.target.value })}
              placeholder="e.g. Can I use niacinamide with vitamin C?"
            />
            <TextAreaField
              className="mt-2"
              aria-label={`Answer ${index + 1}`}
              maxLength={3000}
              rows={3}
              value={faq.answer}
              onChange={(e) => update(index, { answer: e.target.value })}
              placeholder="A direct 2–4 sentence answer. Google may show this in search results."
              helper={
                incomplete ? (
                  <span className="text-amber-800">
                    Questions without both a question and an answer are not
                    saved.
                  </span>
                ) : undefined
              }
            />
          </div>
        );
      })}
      {value.length < max ? (
        <Button
          size="sm"
          icon={<FiPlus />}
          onClick={() => onChange([...value, { question: "", answer: "" }])}
        >
          Add question
        </Button>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------- product picker */

const productPrice = (p: BlogLinkedProduct) =>
  p.discountPrice && p.discountPrice < (p.price ?? 0)
    ? p.discountPrice
    : p.price;

const productMeta = (p: BlogLinkedProduct) =>
  `${p.id}${productPrice(p) ? `, ${formatTaka(productPrice(p), 2)}` : ""}`;

export const ProductPicker = ({
  value,
  onChange,
  max = 12,
}: {
  value: BlogLinkedProduct[];
  onChange: (value: BlogLinkedProduct[]) => void;
  max?: number;
}) => {
  const [query, setQuery] = useState("");
  const search = query.trim();
  const canSearch = search.length >= 2;

  const { api, getKey } = getAdminProductListApi({
    name: search,
    size: 8,
    page: 1,
    stock: "",
  });
  const { data, isFetching } = useQuery(getKey(), api, {
    enabled: canSearch,
    refetchOnWindowFocus: false,
    keepPreviousData: true,
  });
  const results = canSearch ? (data?.results ?? []) : [];

  const add = (productId: string) => {
    const product = results.find(({ _id }) => _id === productId);
    if (!product || value.some(({ _id }) => _id === productId)) return;
    const { _id, id, name, slug, mainImageUrl, price, discountPrice, brand } =
      product;
    onChange([
      ...value,
      { _id, id, name, slug, mainImageUrl, price, discountPrice, brand },
    ]);
  };

  return (
    <div className="space-y-3">
      {value.length < max ? (
        <Combobox
          aria-label="Search products by name"
          placeholder="Search products by name"
          value=""
          onChange={add}
          onSearch={setQuery}
          loading={canSearch && isFetching}
          emptyText={
            canSearch ? "No products found" : "Type at least 2 letters"
          }
          options={results.map((product) => ({
            value: product._id,
            label: product.name,
            description: productMeta(product),
            disabled: value.some(({ _id }) => _id === product._id),
          }))}
        />
      ) : (
        <p className="text-xs text-gray-500">Maximum of {max} products.</p>
      )}

      {value.length ? (
        <ul className="m-0 list-none divide-y divide-line">
          {value.map((product) => (
            <li
              key={product._id}
              className="m-0 flex items-center gap-2 py-2 last:pb-0"
            >
              <CellMain
                className="flex-1"
                title={product.name}
                image={product.mainImageUrl ?? null}
                meta={productMeta(product)}
              />
              <IconButton
                label={`Remove ${product.name}`}
                tone="danger"
                onClick={() =>
                  onChange(value.filter(({ _id }) => _id !== product._id))
                }
              >
                <FiX aria-hidden className="size-4" />
              </IconButton>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------ Google preview */

const truncate = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;

export const GooglePreview = ({
  title,
  description,
  url,
  date,
}: {
  title: string;
  description: string;
  url: string;
  date?: string;
}) => (
  <div className="rounded-md bg-gray-50 p-4">
    <p className="mb-2 text-xs text-gray-500">Google preview</p>
    <p className="text-ui text-gray-900">Bongoboti</p>
    <p className="truncate text-xs text-gray-600" title={url}>
      {url}
    </p>
    <p className="mt-2 text-base leading-snug break-words text-blue-800">
      {truncate(title || "Post title", 60)}
    </p>
    <p className="mt-1 text-xs break-words text-gray-600">
      {date ? <span className="text-gray-500">{date}: </span> : null}
      {truncate(
        description || "Add a meta description or brief to control this text.",
        158,
      )}
    </p>
  </div>
);

/* ----------------------------------------------------------- checklist */

export interface ChecklistItem {
  label: string;
  ok: boolean;
  /** Warnings are advice; failures block nothing but are shown red. */
  level?: "warn" | "fail";
}

export const SeoChecklist = ({ items }: { items: ChecklistItem[] }) => {
  const passed = items.filter((item) => item.ok).length;
  const score = items.length ? Math.round((passed / items.length) * 100) : 0;
  const color =
    score >= 85
      ? "bg-emerald-500"
      : score >= 60
        ? "bg-amber-500"
        : "bg-red-500";
  return (
    <div>
      <div className="mb-3 flex items-center gap-3">
        <div
          aria-hidden
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100"
        >
          <div
            className={`h-full rounded-full ${color}`}
            style={{ width: `${score}%` }}
          />
        </div>
        <span className="text-xs font-medium text-gray-900 tabular-nums">
          {passed}/{items.length}
        </span>
      </div>
      <ul className="m-0 grid list-none grid-cols-1 gap-2">
        {items.map((item) => (
          <li key={item.label} className="m-0 flex items-start gap-2 text-xs">
            {item.ok ? (
              <FiCheckCircle
                role="img"
                aria-label="Done"
                className="mt-px size-3.5 shrink-0 text-emerald-600"
              />
            ) : (
              <FiAlertCircle
                role="img"
                aria-label="To do"
                className={`mt-px size-3.5 shrink-0 ${
                  item.level === "fail" ? "text-red-600" : "text-amber-600"
                }`}
              />
            )}
            <span className={item.ok ? "text-gray-500" : "text-gray-900"}>
              {item.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

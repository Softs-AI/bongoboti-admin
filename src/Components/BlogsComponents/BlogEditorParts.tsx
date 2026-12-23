import { AWS_IMAGE_URL } from "@/environment/environment";
import { getAdminProductListApi } from "@/services/adminProductsServices";
import type { BlogFaq, BlogLinkedProduct } from "@/services/adminBlogServices";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useLayoutEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiChevronDown,
  FiChevronUp,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import { Button, IconButton, Panel } from "../ui";
import { getFieldClass } from "../ReusableComponents/formFieldStyles";
import { inputClass } from "./blogEditorStyles";

/* Small building blocks used by the blog editor. */

export function EditorCard({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Panel title={title} description={description} actions={action}>
      {children}
    </Panel>
  );
}

/** Label for the control that follows it; the two are linked on mount. */
export function FieldLabel({
  children,
  required,
  hint,
}: {
  children: ReactNode;
  required?: boolean;
  hint?: string;
}) {
  const id = useId();
  const ref = useRef<HTMLLabelElement>(null);
  useLayoutEffect(() => {
    const label = ref.current;
    const control = label?.parentElement?.querySelector("input, select, textarea");
    if (!label || !control) return;
    if (!control.id) control.id = id;
    label.htmlFor = control.id;
  }, [id]);

  return (
    <label
      ref={ref}
      className="mb-1.5 flex items-baseline justify-between gap-2 text-xs font-medium text-gray-700"
    >
      <span>
        {children}
        {required ? <span className="ml-0.5 text-red-600">*</span> : null}
      </span>
      {hint ? <span className="font-normal text-gray-500 tabular-nums">{hint}</span> : null}
    </label>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-3">
      <span>
        <span className="block text-sm font-medium text-gray-900">{label}</span>
        {description ? <span className="block text-xs text-gray-500">{description}</span> : null}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
          checked ? "bg-brand-600" : "bg-gray-300"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
            checked ? "translate-x-[18px]" : "translate-x-0.5"
          }`}
        />
      </button>
    </label>
  );
}

/* ------------------------------------------------------------------ tags */

export function TagInput({
  value,
  onChange,
  max = 10,
  placeholder = "Type and press Enter",
}: {
  value: string[];
  onChange: (value: string[]) => void;
  max?: number;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");

  const add = (raw: string) => {
    const parts = raw
      .split(",")
      .map((part) => part.trim().replace(/\s+/g, " "))
      .filter(Boolean);
    if (!parts.length) return;
    const next = [...value];
    for (const part of parts) {
      if (next.length >= max) break;
      if (!next.some((tag) => tag.toLowerCase() === part.toLowerCase())) next.push(part.slice(0, 40));
    }
    onChange(next);
    setDraft("");
  };

  return (
    <div>
      <div className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border border-gray-300 bg-white px-1.5 py-1 transition-colors duration-150 hover:border-gray-400 focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-600/15">
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-0.5 rounded bg-gray-100 py-0.5 pl-2 pr-0.5 text-xs font-medium text-gray-800"
          >
            {tag}
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={() => onChange(value.filter((t) => t !== tag))}
              className="rounded p-1 text-gray-500 hover:bg-gray-200 hover:text-gray-900"
            >
              <FiX className="h-3 w-3" />
            </button>
          </span>
        ))}
        {value.length < max ? (
          <input
            value={draft}
            onChange={(e) => {
              if (e.target.value.includes(",")) add(e.target.value);
              else setDraft(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add(draft);
              } else if (e.key === "Backspace" && !draft && value.length) {
                onChange(value.slice(0, -1));
              }
            }}
            onBlur={() => add(draft)}
            placeholder={value.length ? "" : placeholder}
            className="min-w-[120px] flex-1 border-0 bg-transparent px-1 py-0.5 text-sm outline-none"
          />
        ) : null}
      </div>
      <p className="mt-1.5 text-xs text-gray-500">
        {value.length}/{max}, separate with Enter or comma
      </p>
    </div>
  );
}

/* -------------------------------------------------------- key takeaways */

export function TakeawaysEditor({
  value,
  onChange,
  max = 8,
}: {
  value: string[];
  onChange: (value: string[]) => void;
  max?: number;
}) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const text = draft.trim();
    if (!text || value.length >= max) return;
    onChange([...value, text.slice(0, 300)]);
    setDraft("");
  };
  const move = (index: number, dir: -1 | 1) => {
    const j = index + dir;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[index], next[j]] = [next[j], next[index]];
    onChange(next);
  };

  return (
    <div className="space-y-2">
      {value.length ? (
        <ol className="m-0 list-none divide-y divide-line border-y border-line">
          {value.map((point, index) => (
            <li
              key={`${index}-${point.slice(0, 12)}`}
              className="m-0 flex items-center gap-2 py-1"
            >
              <span className="w-5 shrink-0 text-right text-xs text-gray-500 tabular-nums">
                {index + 1}
              </span>
              <input
                value={point}
                aria-label={`Takeaway ${index + 1}`}
                maxLength={300}
                onChange={(e) => onChange(value.map((p, i) => (i === index ? e.target.value : p)))}
                className="h-9 min-w-0 flex-1 rounded-md border-0 bg-transparent px-2 text-sm text-gray-900"
              />
              <div className="flex shrink-0 items-center">
                <IconButton label="Move up" disabled={index === 0} onClick={() => move(index, -1)}>
                  <FiChevronUp className="h-3.5 w-3.5" />
                </IconButton>
                <IconButton
                  label="Move down"
                  disabled={index === value.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <FiChevronDown className="h-3.5 w-3.5" />
                </IconButton>
                <IconButton
                  label="Remove"
                  tone="danger"
                  onClick={() => onChange(value.filter((_, i) => i !== index))}
                >
                  <FiTrash2 className="h-3.5 w-3.5" />
                </IconButton>
              </div>
            </li>
          ))}
        </ol>
      ) : null}
      {value.length < max ? (
        <div className="flex gap-2">
          <input
            value={draft}
            maxLength={300}
            aria-label="New takeaway"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
            }}
            placeholder="e.g. Store your saree folded in a soft cotton cloth"
            className={inputClass}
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
}

/* ------------------------------------------------------------------ FAQs */

export function FaqEditor({
  value,
  onChange,
  max = 20,
}: {
  value: BlogFaq[];
  onChange: (value: BlogFaq[]) => void;
  max?: number;
}) {
  const update = (index: number, patch: Partial<BlogFaq>) =>
    onChange(value.map((faq, i) => (i === index ? { ...faq, ...patch } : faq)));
  const move = (index: number, dir: -1 | 1) => {
    const j = index + dir;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[index], next[j]] = [next[j], next[index]];
    onChange(next);
  };

  return (
    <div className="space-y-5">
      {value.map((faq, index) => {
        const incomplete = !faq.question.trim() || !faq.answer.trim();
        return (
          <div
            key={index}
            className="border-b border-line pb-5"
          >
            <div className="mb-1 flex items-center justify-between">
              <span className="text-xs font-medium text-gray-700">
                Question {index + 1}
              </span>
              <div className="flex items-center">
                <IconButton label="Move up" disabled={index === 0} onClick={() => move(index, -1)}>
                  <FiChevronUp className="h-3.5 w-3.5" />
                </IconButton>
                <IconButton
                  label="Move down"
                  disabled={index === value.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <FiChevronDown className="h-3.5 w-3.5" />
                </IconButton>
                <IconButton
                  label="Remove"
                  tone="danger"
                  onClick={() => onChange(value.filter((_, i) => i !== index))}
                >
                  <FiTrash2 className="h-3.5 w-3.5" />
                </IconButton>
              </div>
            </div>
            <input
              value={faq.question}
              aria-label={`Question ${index + 1}`}
              maxLength={300}
              onChange={(e) => update(index, { question: e.target.value })}
              placeholder="e.g. Can I use niacinamide with vitamin C?"
              className={`${inputClass} font-medium`}
            />
            <textarea
              value={faq.answer}
              aria-label={`Answer ${index + 1}`}
              maxLength={3000}
              rows={3}
              onChange={(e) => update(index, { answer: e.target.value })}
              placeholder="A direct 2–4 sentence answer. Google may show this in search results."
              className={`${inputClass} mt-2 resize-y`}
            />
            {incomplete ? (
              <p className="mt-1 text-xs text-amber-700">
                Questions without both a question and an answer are not saved.
              </p>
            ) : null}
          </div>
        );
      })}
      {value.length < max ? (
        <Button
          icon={<FiPlus />}
          onClick={() => onChange([...value, { question: "", answer: "" }])}
        >
          Add question
        </Button>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------- product picker */

const productPrice = (p: BlogLinkedProduct) =>
  p.discountPrice && p.discountPrice < (p.price ?? 0) ? p.discountPrice : p.price;

export function ProductPicker({
  value,
  onChange,
  max = 12,
}: {
  value: BlogLinkedProduct[];
  onChange: (value: BlogLinkedProduct[]) => void;
  max?: number;
}) {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const { api, getKey } = getAdminProductListApi({ name: debounced, size: 8, page: 1, stock: "" });
  const { data, isFetching } = useQuery(getKey(), api, {
    enabled: debounced.length >= 2,
    refetchOnWindowFocus: false,
    keepPreviousData: true,
  });
  const selectedIds = new Set(value.map((p) => p._id));
  const results = debounced.length >= 2 ? data?.results ?? [] : [];

  return (
    <div className="space-y-3">
      {value.length ? (
        <ul className="m-0 list-none divide-y divide-line">
          {value.map((product) => (
            <li
              key={product._id}
              className="m-0 flex items-center gap-2.5 py-1.5 first:pt-0"
            >
              {product.mainImageUrl ? (
                <img
                  src={`${AWS_IMAGE_URL}/${product.mainImageUrl}`}
                  alt=""
                  className="h-9 w-9 shrink-0 rounded-md border border-line bg-white object-cover"
                />
              ) : (
                <span className="h-9 w-9 shrink-0 rounded-md bg-gray-200" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-gray-900">{product.name}</p>
                <p className="text-xs text-gray-500">
                  {product.id}
                  {productPrice(product) ? `, ৳${productPrice(product)}` : ""}
                </p>
              </div>
              <IconButton
                label="Remove product"
                tone="danger"
                onClick={() => onChange(value.filter((p) => p._id !== product._id))}
              >
                <FiX className="h-3.5 w-3.5" />
              </IconButton>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-gray-500">
          Products mentioned in the article. They appear in a “Shop this article” box.
        </p>
      )}

      {value.length < max ? (
        <div>
          <div className="relative">
            <FiSearch className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              aria-label="Search products by name"
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name"
              className={getFieldClass(false, "pr-3 pl-8")}
            />
          </div>
          {debounced.length >= 2 ? (
            <ul className="mx-0 mt-1.5 mb-0 max-h-64 list-none overflow-y-auto rounded-md border border-line bg-white py-1">
              {isFetching && !results.length ? (
                <li className="m-0 px-3 py-2 text-xs text-gray-500">Searching…</li>
              ) : results.length ? (
                results.map((product) => {
                  const picked = selectedIds.has(product._id);
                  return (
                    <li key={product._id} className="m-0">
                      <button
                        type="button"
                        disabled={picked}
                        onClick={() => {
                          onChange([
                            ...value,
                            {
                              _id: product._id,
                              id: product.id,
                              name: product.name,
                              slug: product.slug,
                              mainImageUrl: product.mainImageUrl,
                              price: product.price,
                              discountPrice: product.discountPrice,
                              brand: product.brand,
                            },
                          ]);
                          setSearch("");
                        }}
                        className="flex w-full items-center gap-2 px-2 py-1.5 text-left hover:bg-gray-50 disabled:cursor-default disabled:opacity-50 disabled:hover:bg-white"
                      >
                        {product.mainImageUrl ? (
                          <img
                            src={`${AWS_IMAGE_URL}/${product.mainImageUrl}`}
                            alt=""
                            className="h-8 w-8 shrink-0 rounded border border-line object-cover"
                          />
                        ) : (
                          <span className="h-8 w-8 shrink-0 rounded bg-gray-200" />
                        )}
                        <span className="min-w-0 flex-1 truncate text-xs text-gray-800">
                          {product.name}
                        </span>
                        {picked ? (
                          <FiCheckCircle className="h-4 w-4 shrink-0 text-emerald-500" />
                        ) : (
                          <FiPlus className="h-4 w-4 shrink-0 text-gray-400" />
                        )}
                      </button>
                    </li>
                  );
                })
              ) : (
                <li className="m-0 px-3 py-2 text-xs text-gray-500">No products found.</li>
              )}
            </ul>
          ) : null}
        </div>
      ) : (
        <p className="text-xs text-gray-500">Maximum of {max} products.</p>
      )}
    </div>
  );
}

/* ------------------------------------------------------ Google preview */

const truncate = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;

export function GooglePreview({
  title,
  description,
  url,
  date,
}: {
  title: string;
  description: string;
  url: string;
  date?: string;
}) {
  return (
    <div className="rounded-lg border border-line bg-white p-4">
      <p className="mb-2 text-xs text-gray-500">Google preview</p>
      <div className="min-w-0">
        <p className="text-sm leading-tight text-gray-900">Bongoboti</p>
        <p className="truncate text-xs leading-tight text-gray-600">{url}</p>
      </div>
      <p className="mt-2 text-lg leading-snug break-words text-blue-800">
        {truncate(title || "Post title", 60)}
      </p>
      <p className="mt-0.5 text-sm leading-snug text-gray-600">
        {date ? <span className="text-gray-500">{date}: </span> : null}
        {truncate(description || "Add a meta description or brief to control this text.", 158)}
      </p>
    </div>
  );
}

/* ----------------------------------------------------------- checklist */

export interface ChecklistItem {
  label: string;
  ok: boolean;
  /** Warnings are advice; failures block nothing but are shown red. */
  level?: "warn" | "fail";
}

export function SeoChecklist({ items }: { items: ChecklistItem[] }) {
  const passed = items.filter((item) => item.ok).length;
  const score = items.length ? Math.round((passed / items.length) * 100) : 0;
  const color = score >= 85 ? "bg-emerald-500" : score >= 60 ? "bg-amber-500" : "bg-red-500";
  return (
    <div>
      <div className="mb-3 flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
          <div className={`h-full rounded-full ${color}`} style={{ width: `${score}%` }} />
        </div>
        <span className="text-xs font-medium text-gray-900 tabular-nums">
          {passed}/{items.length}
        </span>
      </div>
      <ul className="m-0 list-none space-y-2">
        {items.map((item) => (
          <li key={item.label} className="m-0 flex items-start gap-2 text-xs">
            {item.ok ? (
              <FiCheckCircle className="mt-px h-3.5 w-3.5 shrink-0 text-emerald-600" />
            ) : (
              <FiAlertCircle
                className={`mt-px h-3.5 w-3.5 shrink-0 ${
                  item.level === "fail" ? "text-red-600" : "text-amber-600"
                }`}
              />
            )}
            <span className={item.ok ? "text-gray-500" : "text-gray-800"}>{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

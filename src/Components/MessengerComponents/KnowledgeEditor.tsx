import {
  Button,
  ErrorState,
  FormFooter,
  FormGrid,
  FormSection,
  formatNumber,
  formatTaka,
  Panel,
  Skeleton,
  TextAreaField,
  Thumb,
} from "@/Components/ui";
import { getProductKnowledge, KNOWLEDGE_KEY, saveProductKnowledge } from "@/services/messengerServices";
import { KnowledgePhoto, ProductKnowledge } from "@/Types/messengerTypes";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiCheck } from "react-icons/fi";
import { errorText } from "../Assistant/settings/errorText";
import KnowledgePhotos from "./KnowledgePhotos";
import { joinTopics, splitTopics, TopicKey, TOPICS } from "./knowledgeTopics";

// Keep in step with the backend's messenger/knowledge.ts.
const MAX_TEXT = 10_000;

interface EditorProps {
  onDirty: (dirty: boolean) => void;
}

/** Product copy is saved as HTML. */
const plainText = (html = "") => new DOMParser().parseFromString(html, "text/html").body.textContent?.trim() ?? "";

const fieldId = (key: TopicKey) => `knowledge-${key}`;

/** What the AI has from the product page, and what is still open. */
const Rail = ({ product, done }: { product: ProductKnowledge["product"]; done: { id: string; label: string; done: boolean }[] }) => {
  const about = plainText(product.details ?? product.productDescription);
  return (
    <div className="flex min-w-0 flex-col gap-5 max-lg:order-first lg:sticky lg:top-0">
      <Panel>
        <div className="flex gap-3">
          <Thumb src={product.mainImageUrl} className="h-24 w-18" />
          <div className="min-w-0">
            <h2 className="m-0 line-clamp-3 text-heading font-semibold break-words text-gray-900">{product.name}</h2>
            <p className="m-0 mt-1 text-sm text-gray-700 tabular-nums">{formatTaka(product.discountPrice || product.price)}</p>
          </div>
        </div>
        <details className="mt-4 border-t border-line pt-3">
          <summary className="cursor-pointer text-ui font-medium text-gray-900">What the product page says</summary>
          <p className="m-0 mt-2 max-h-60 overflow-y-auto overscroll-contain text-ui break-words whitespace-pre-line text-gray-500">
            {about || "It has no description, so your answers matter more here."}
          </p>
        </details>
      </Panel>
      <Panel className="max-lg:hidden" title="Answered" actions={
        <span className="text-xs text-gray-500 tabular-nums">
          {done.filter((item) => item.done).length} of {done.length}
        </span>
      }>
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {done.map((item) => (
            <li key={item.id} className="m-0 flex items-center gap-2.5 text-ui">
              <span
                aria-hidden
                className={`flex size-4.5 shrink-0 items-center justify-center rounded-full border ${
                  item.done ? "border-emerald-600 bg-emerald-600 text-white" : "border-field"
                }`}
              >
                {item.done ? <FiCheck className="size-3" /> : null}
              </span>
              <a
                href={`#${item.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  const target = document.getElementById(item.id);
                  target?.scrollIntoView({ block: "center" });
                  target?.focus({ preventScroll: true });
                }}
                className={`min-w-0 hover:text-brand-600 ${item.done ? "text-gray-500" : "text-gray-900"}`}
              >
                {item.label}
                <span className="sr-only">{item.done ? ", answered" : ", still empty"}</span>
              </a>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
};

const Form = ({ knowledge, onDirty }: EditorProps & { knowledge: ProductKnowledge }) => {
  const queryClient = useQueryClient();
  const { product } = knowledge;
  const [texts, setTexts] = useState(() => splitTopics(knowledge.text));
  const [photos, setPhotos] = useState<KnowledgePhoto[]>(knowledge.photos);
  const [uploading, setUploading] = useState(false);
  const text = joinTopics(texts);
  const dirty =
    text !== joinTopics(splitTopics(knowledge.text)) || JSON.stringify(photos) !== JSON.stringify(knowledge.photos);
  const tooLong = text.length - MAX_TEXT;
  const unnamed = photos.filter(({ note }) => !note.trim()).length;

  useEffect(() => {
    onDirty(dirty);
    return () => onDirty(false);
  }, [dirty, onDirty]);

  const save = useMutation({
    mutationFn: () => saveProductKnowledge({ productId: product._id, text, photos }),
    onSuccess: () => {
      toast.success("Saved. The AI uses it from the next reply.");
      void queryClient.invalidateQueries({ queryKey: [KNOWLEDGE_KEY] });
    },
    onError: (cause) => toast.error(errorText(cause), { duration: 8000 }),
  });

  const status =
    tooLong > 0
      ? `Too long by ${formatNumber(tooLong)} characters. Shorten an answer to save.`
      : uploading
        ? "Uploading photos"
        : unnamed
          ? `${unnamed} ${unnamed === 1 ? "photo does" : "photos do"} not say what ${unnamed === 1 ? "it shows" : "they show"}`
          : dirty
            ? "Not saved yet"
            : text || photos.length
              ? "Everything is saved"
              : "Nothing added yet";

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate();
      }}
    >
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-5">
          <FormSection
            title="Answers for customers"
            description="In Bangla or English, short is fine. Write only what is true: the AI repeats it."
          >
            <FormGrid cols={2}>
              {TOPICS.map(({ key, label, question, placeholder }) => (
                <TextAreaField
                  key={key}
                  id={fieldId(key)}
                  label={label}
                  helper={question}
                  placeholder={`Example: ${placeholder}`}
                  rows={4}
                  autoGrow
                  value={texts[key]}
                  onChange={(event) => {
                    const { value } = event.target;
                    setTexts((previous) => ({ ...previous, [key]: value }));
                  }}
                />
              ))}
            </FormGrid>
          </FormSection>
          <KnowledgePhotos photos={photos} onChange={setPhotos} onUploading={setUploading} />
        </div>
        <Rail
          product={product}
          done={[
            ...TOPICS.map(({ key, label }) => ({ id: fieldId(key), label, done: Boolean(texts[key].trim()) })),
            { id: "knowledge-photos", label: "Photos", done: photos.length > 0 },
          ]}
        />
      </div>
      <FormFooter status={status}>
        <Button type="submit" variant="primary" loading={save.isLoading} disabled={!dirty || uploading || tooLong > 0}>
          {knowledge.text || knowledge.photos.length ? "Update knowledge" : "Save knowledge"}
        </Button>
      </FormFooter>
    </form>
  );
};

/** What the AI may say and show about one product. */
const KnowledgeEditor = ({ productId, onDirty }: EditorProps & { productId: string }) => {
  const { data, isError, error, refetch, dataUpdatedAt } = useQuery({
    queryKey: [KNOWLEDGE_KEY, productId],
    queryFn: () => getProductKnowledge(productId),
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    cacheTime: 0,
  });
  if (data) return <Form key={dataUpdatedAt} knowledge={data} onDirty={onDirty} />;
  if (isError) return <ErrorState message={errorText(error)} onRetry={() => void refetch()} />;
  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <Skeleton className="h-112 w-full" />
      <Skeleton className="h-40 w-full max-lg:order-first" />
    </div>
  );
};

export default KnowledgeEditor;

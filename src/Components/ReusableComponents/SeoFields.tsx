import { FormGrid, TextAreaField, TextField } from "@/Components/ui";
import SeoFieldMeter from "./SeoFieldMeter";

/** Loaded records can miss any of these. */
export interface SeoValues {
  metaTitle?: string;
  metaDescription?: string;
  imageAlt?: string;
  keywords?: string;
}


/** The search-result fields every catalogue record has. */
const SeoFields = ({
  values,
  onChange,
  imageAltPlaceholder,
  withImageAlt = true,
  keywordsPlaceholder = "comma, separated, search words",
}: {
  values: SeoValues;
  onChange: (change: SeoValues) => void;
  imageAltPlaceholder?: string;
  withImageAlt?: boolean;
  keywordsPlaceholder?: string;
}) => {
  const {
    metaTitle = "",
    metaDescription = "",
    imageAlt = "",
    keywords = "",
  } = values;
  return (
    <FormGrid>
      <TextField
        label="Meta title"
        className={withImageAlt ? "" : "sm:col-span-full"}
        value={metaTitle ?? ""}
        placeholder="Title shown in search results"
        onChange={(event) => onChange({ metaTitle: event.target.value })}
        helper={
          <SeoFieldMeter
            kind="title"
            value={metaTitle}
            showWordCount
            className=""
          />
        }
      />
      {withImageAlt ? (
        <TextField
          label="Image alt text"
          value={imageAlt ?? ""}
          placeholder={imageAltPlaceholder ?? "Describe the image"}
          onChange={(event) => onChange({ imageAlt: event.target.value })}
          helper={<SeoFieldMeter kind="alt" value={imageAlt} className="" />}
        />
      ) : null}
      <TextAreaField
        label="Meta description"
        value={metaDescription ?? ""}
        placeholder="One or two sentences shown in search results"
        onChange={(event) => onChange({ metaDescription: event.target.value })}
        helper={
          <SeoFieldMeter
            kind="description"
            value={metaDescription}
            showWordCount
            className=""
          />
        }
      />
      <TextAreaField
        label="Keywords"
        value={keywords ?? ""}
        placeholder={keywordsPlaceholder}
        onChange={(event) => onChange({ keywords: event.target.value })}
        helper={<SeoFieldMeter kind="keywords" value={keywords} className="" />}
      />
    </FormGrid>
  );
};

export default SeoFields;

import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { ReactNode, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiFileText, FiSearch } from "react-icons/fi";
import AdminFormModal, {
  FormActions,
  FormField,
  FormSection,
} from "./AdminFormModal";
import AdminImageSelector from "./AdminImageSelector";
import CustomTextEditorTwo from "./CustomTextEditorTwo";
import { getFieldClass } from "./formFieldStyles";
import SeoFieldMeter from "./SeoFieldMeter";

/**
 * Add/edit modal for occasions and fabrics. Same look as the brand
 * modal (details → SEO → description); only the labels and API path differ.
 */
export interface TaxonomyFormConfig {
  /** "Occasion" / "Fabric" */
  singular: string;
  /** API path segment: "occasions" / "fabrics" */
  apiPath: string;
  /** S3 folder for the image */
  folderName: string;
  icon: ReactNode;
  namePlaceholder: string;
  briefPlaceholder: string;
}

interface Props {
  config: TaxonomyFormConfig;
  type: string;
  handleUpdateBanners: () => void;
  handleClose: () => void;
  editBrandData?: any;
}

const toSlug = (value: string) =>
  value
    ?.replace(/ /g, "-")
    ?.replace(/[^a-zA-Z0-9-]/g, "")
    ?.toLowerCase()
    ?.replace("--", "-");

const TaxonomyFormModal = ({
  config,
  type,
  handleUpdateBanners,
  handleClose,
  editBrandData,
}: Props) => {
  const isEdit = type === "edit";
  const lower = config.singular.toLowerCase();

  const [currentFile, setCurrentFile] = useState<any>("");
  const [isSaving, setIsSaving] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [name, setName] = useState("");
  const [brief, setBrief] = useState("");
  const [description, setDescription] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [keywords, setKeywords] = useState("");

  useEffect(() => {
    if (!isEdit || !editBrandData?.id) return;
    setIsFetching(true);
    axios
      .get(`${BASE_URL_ADMIN}/${config.apiPath}/get-single/${editBrandData.id}`)
      .then((res) => {
        const data = res.data?.result;
        setName(data?.name ?? "");
        setBrief(data?.brief ?? "");
        setDescription(data?.description ?? "");
        setMetaTitle(data?.metaTitle ?? "");
        setMetaDescription(data?.metaDescription ?? "");
        setKeywords(data?.keywords ?? "");
        setCurrentFile(data?.imageUrl ?? "");
      })
      .catch(() => toast.error(`Failed to load ${lower} data`))
      .finally(() => setIsFetching(false));
  }, [isEdit, editBrandData?.id, config.apiPath, lower]);

  const handleUploadImageFile = async (file: any) => {
    try {
      if (!file?.name) {
        toast.error("Invalid file");
        return;
      }
      const res = await axios.post(`${BASE_URL_ADMIN}/aws/upload-others`, {
        folderName: config.folderName,
        filename: file.name,
        extension: "png",
        contentType: file.type,
      });
      await fetch(res.data.signed_url, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      setCurrentFile(res.data?.key);
      toast.success("Image uploaded");
    } catch (error) {
      toast.error("Error uploading image");
    }
  };

  const handleSubmit = async () => {
    setIsSaving(true);
    const payload = {
      imageUrl: currentFile || null,
      name,
      slug: toSlug(name),
      brief: brief ?? "",
      description: description ?? "",
      metaTitle: metaTitle ?? "",
      metaDescription: metaDescription ?? "",
      keywords: keywords ?? "",
    };
    try {
      if (isEdit) {
        await axios.patch(
          `${BASE_URL_ADMIN}/${config.apiPath}/update/${editBrandData?.id}`,
          payload
        );
        toast.success(`${config.singular} updated successfully`);
      } else {
        await axios.post(`${BASE_URL_ADMIN}/${config.apiPath}/add-new`, payload);
        toast.success(`${config.singular} added successfully`);
      }
      handleUpdateBanners();
      handleClose();
    } catch (error) {
      toast.error(`Failed to save the ${lower}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AdminFormModal
      title={isEdit ? `Update ${lower}` : `Add new ${lower}`}
      subtitle={
        isEdit
          ? name || `Edit this ${lower}'s details and SEO.`
          : `Create a ${lower} with its image, brief and SEO details.`
      }
      icon={config.icon}
      onClose={handleClose}
      footer={
        <FormActions
          onCancel={handleClose}
          onSave={handleSubmit}
          isSaving={isSaving}
          disabled={isFetching || name.trim().length === 0}
          saveLabel={isEdit ? `Update ${lower}` : `Save ${lower}`}
        />
      }
    >
      <div className="relative space-y-4">
        {isFetching && (
          <div className="absolute inset-0 z-10 flex items-start justify-center rounded-xl bg-white/70 pt-24">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#8a1538] border-t-transparent" />
          </div>
        )}

        <FormSection title={`${config.singular} details`} icon={config.icon}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-3">
              <AdminImageSelector
                label="Image"
                newImage={currentFile}
                previousImage={isEdit ? (currentFile ?? "") : ""}
                setNewImage={handleUploadImageFile}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 md:col-span-9">
              <FormField
                label={`${config.singular} name`}
                required
                hint={name ? `URL slug: ${toSlug(name)}` : undefined}
              >
                <input
                  type="text"
                  value={name}
                  className={getFieldClass(false, "px-3 py-2")}
                  placeholder={config.namePlaceholder}
                  onChange={(e) => setName(e.target.value)}
                />
              </FormField>
              <FormField
                label="Brief"
                hint="A short summary shown at the top of its page."
              >
                <textarea
                  value={brief}
                  className={getFieldClass(false, "h-24 resize-y px-3 py-2")}
                  placeholder={config.briefPlaceholder}
                  onChange={(e) => setBrief(e.target.value)}
                />
              </FormField>
            </div>
          </div>
        </FormSection>

        <FormSection
          title="SEO"
          subtitle={`Optional, but improves how this ${lower} appears in search.`}
          icon={<FiSearch className="size-3.5" />}
        >
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="md:col-span-2">
              <FormField label="Meta title">
                <input
                  type="text"
                  value={metaTitle}
                  className={getFieldClass(false, "px-3 py-2")}
                  placeholder="Enter meta title"
                  onChange={(e) => setMetaTitle(e.target.value)}
                />
                <SeoFieldMeter kind="title" value={metaTitle} showWordCount />
              </FormField>
            </div>

            <FormField label="Meta description">
              <textarea
                className={getFieldClass(false, "h-24 resize-y px-3 py-2")}
                value={metaDescription}
                placeholder="One or two sentences shown in search results"
                onChange={(e) => setMetaDescription(e.target.value)}
              />
              <SeoFieldMeter
                kind="description"
                value={metaDescription}
                showWordCount
              />
            </FormField>

            <FormField label="Keywords">
              <textarea
                className={getFieldClass(false, "h-24 resize-y px-3 py-2")}
                value={keywords}
                placeholder="wedding, eid, puja"
                onChange={(e) => setKeywords(e.target.value)}
              />
              <SeoFieldMeter kind="keywords" value={keywords} />
            </FormField>
          </div>
        </FormSection>

        <FormSection
          title={`${config.singular} description`}
          icon={<FiFileText className="size-3.5" />}
        >
          <CustomTextEditorTwo
            placeholder="Write your content here"
            value={description || ""}
            handleChange={(value) => setDescription(value)}
            label=""
            height={200}
          />
        </FormSection>
      </div>
    </AdminFormModal>
  );
};

export default TaxonomyFormModal;

import {
  Button,
  ErrorState,
  PageHeader,
  Panel,
  Skeleton,
} from "@/Components/ui";
import { FORM_PAGE_CLASS } from "@/Components/SettingsUI/SettingsUI";
import { useEffect, useState } from "react";

import CustomTextEditorTwo from "../CustomTextEditorTwo";

interface Props {
  label: string;
  handleUpdate: (content: string) => void;
  previousValue: string;
  isLoading: boolean;
  isSaving: boolean;
  /** The saved text could not be read, so saving would overwrite it unseen. */
  isError: boolean;
  onRetry: () => void;
}

const CommonContentUpdateComponent = ({
  label,
  handleUpdate,
  previousValue,
  isLoading,
  isSaving,
  isError,
  onRetry,
}: Props) => {
  const [content, setContent] = useState<string>("");
  useEffect(() => {
    if (previousValue) {
      setContent(previousValue);
    }
  }, [previousValue]);

  if (isError) {
    return (
      <div className={FORM_PAGE_CLASS}>
        <PageHeader title={label} />
        <Panel>
          <ErrorState
            message={`${label} could not be loaded, so it cannot be edited now.`}
            onRetry={onRetry}
          />
        </Panel>
      </div>
    );
  }

  return (
    <div className={FORM_PAGE_CLASS}>
      <PageHeader
        title={label}
        description="Shown on the public website as soon as it is saved."
        actions={
          <Button
            variant="primary"
            disabled={isLoading}
            loading={isSaving}
            onClick={() => handleUpdate(content)}
          >
            Save changes
          </Button>
        }
      />
      {isLoading ? (
        <div role="status" aria-label={`Loading ${label}`}>
          <Skeleton className="h-96 w-full" />
        </div>
      ) : (
        <div
          // Jodit keeps its placeholder over text that was set from outside.
          className={`[&_.jodit-wysiwyg]:min-h-96! ${
            content ? "[&_.jodit-placeholder]:hidden!" : ""
          }`}
        >
          <CustomTextEditorTwo
            placeholder={`Enter ${label}`}
            value={content}
            handleChange={(value) => setContent(value)}
            label=""
          />
        </div>
      )}
    </div>
  );
};

export default CommonContentUpdateComponent;

import { Button, ErrorState, PageHeader, Panel } from "@/Components/ui";
import { useEffect, useState } from "react";

import CustomTextEditorTwo from "../CustomTextEditorTwo";

interface Props {
  label: string;
  handleUpdate: (content: string) => void;
  previousValue: string;
  isLoading: boolean;
  /** The saved text could not be read, so saving would overwrite it unseen. */
  isError: boolean;
  onRetry: () => void;
}

const CommonContentUpdateComponent = ({
  label,
  handleUpdate,
  previousValue,
  isLoading,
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
      <div className="mx-auto w-full max-w-5xl">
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
    <div className="mx-auto w-full max-w-5xl">
      <PageHeader
        title={label}
        description="Shown on the public website as soon as it is saved."
        actions={
          <Button
            variant="primary"
            loading={isLoading}
            onClick={() => handleUpdate(content)}
          >
            Save changes
          </Button>
        }
      />
      <CustomTextEditorTwo
        placeholder={`Enter ${label}`}
        value={content}
        handleChange={(value) => setContent(value)}
        label=""
      />
    </div>
  );
};

export default CommonContentUpdateComponent;

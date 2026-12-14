import { useEffect, useState } from "react";

import CustomTextEditorTwo from "../CustomTextEditorTwo";

interface Props {
  label: string;
  handleUpdate: (content: string) => void;
  previousValue: string;
  isLoading: boolean;
}

const CommonContentUpdateComponent = ({
  label,
  handleUpdate,
  previousValue,
  isLoading,
}: Props) => {
  const [content, setContent] = useState<string>("");
  useEffect(() => {
    if (previousValue) {
      setContent(previousValue);
    }
  }, [previousValue]);

  return (
    <div>
      <div className="mb-4 w-full">
        <CustomTextEditorTwo
          placeholder={`Enter ${label}`}
          value={content}
          handleChange={(value) => setContent(value)}
          label={label}
        />
      </div>
      <div className="flex items-center justify-center">
        <button
          className="bg-primary rounded px-8 py-4 text-white"
          onClick={() => handleUpdate(content)}
          disabled={isLoading}
        >
          Update
        </button>
      </div>
    </div>
  );
};

export default CommonContentUpdateComponent;

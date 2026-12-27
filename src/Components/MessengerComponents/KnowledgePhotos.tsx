import { Button, FileField, FormSection, IconButton, TextField } from "@/Components/ui";
import { uploadKnowledgePhoto } from "@/services/messengerServices";
import { KnowledgePhoto } from "@/Types/messengerTypes";
import { useMutation } from "@tanstack/react-query";
import { Dispatch, SetStateAction, useEffect } from "react";
import toast from "react-hot-toast";
import { FiTrash2 } from "react-icons/fi";
import { errorText } from "../Assistant/settings/errorText";
import { toJpeg } from "./mediaFiles";
import { imageUrl } from "./messengerUtils";

// Keep in step with the backend's messenger/knowledge.ts.
const MAX_PHOTOS = 12;
const MAX_NOTE = 200;
const COMMON_NOTES = ["Full saree", "Border", "Anchal", "Blouse piece", "Worn"];

/** Photos the AI can send, each with what it shows. */
const KnowledgePhotos = ({
  photos,
  onChange,
  onUploading,
}: {
  photos: KnowledgePhoto[];
  onChange: Dispatch<SetStateAction<KnowledgePhoto[]>>;
  onUploading: (uploading: boolean) => void;
}) => {
  const room = MAX_PHOTOS - photos.length;
  const upload = useMutation({
    mutationFn: async (files: File[]) => {
      for (const file of files.slice(0, room)) {
        const key = await uploadKnowledgePhoto(await toJpeg(file));
        onChange((previous) => [...previous, { key, note: "" }]);
      }
      return files.length - room;
    },
    onSuccess: (left) => {
      if (left > 0) toast(`Only ${MAX_PHOTOS} photos fit, so ${left} were left out.`);
    },
    onError: (cause) => toast.error(errorText(cause), { duration: 8000 }),
  });
  useEffect(() => onUploading(upload.isLoading), [upload.isLoading, onUploading]);

  const setNote = (key: string, note: string) =>
    onChange((previous) => previous.map((photo) => (photo.key === key ? { ...photo, note } : photo)));

  return (
    <FormSection
      id="knowledge-photos"
      title="Photos the AI can send"
      description="When a customer asks to see the border or the blouse piece, the AI picks the photo by what you write under it."
      aside={
        <span className="text-xs text-gray-500 tabular-nums">
          {photos.length} of {MAX_PHOTOS}
        </span>
      }
    >
      <ul className="m-0 grid list-none grid-cols-1 gap-x-4 gap-y-5 p-0 sm:grid-cols-2 2xl:grid-cols-3">
        {photos.map((photo, index) => (
          <li key={photo.key} className="m-0 min-w-0">
            <div className="relative">
              <img
                src={imageUrl(photo.key)}
                alt={photo.note || `Photo ${index + 1}`}
                className="aspect-square w-full rounded-md border border-line bg-gray-50 object-contain"
              />
              <IconButton
                className="absolute top-2 right-2 bg-surface shadow-control"
                label={`Remove photo ${index + 1}`}
                onClick={() => onChange((previous) => previous.filter(({ key }) => key !== photo.key))}
              >
                <FiTrash2 className="size-4" />
              </IconButton>
            </div>
            <TextField
              className="mt-2"
              aria-label={`What photo ${index + 1} shows`}
              placeholder="What does it show?"
              maxLength={MAX_NOTE}
              value={photo.note}
              onChange={(event) => setNote(photo.key, event.target.value)}
            />
            {photo.note ? null : (
              <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={`Common answers for photo ${index + 1}`}>
                {COMMON_NOTES.map((note) => (
                  <Button key={note} size="sm" onClick={() => setNote(photo.key, note)}>
                    {note}
                  </Button>
                ))}
              </div>
            )}
          </li>
        ))}
        {room > 0 ? (
          <li className={`m-0 min-w-0 ${photos.length ? "" : "col-span-full"}`}>
            <FileField
              aria-label="Product photos"
              previewClass={photos.length ? "aspect-square" : "min-h-36"}
              prompt={photos.length ? "Add more photos" : "Add photos"}
              loading={upload.isLoading}
              onFiles={(files) => upload.mutate(files)}
            />
          </li>
        ) : null}
      </ul>
    </FormSection>
  );
};

export default KnowledgePhotos;

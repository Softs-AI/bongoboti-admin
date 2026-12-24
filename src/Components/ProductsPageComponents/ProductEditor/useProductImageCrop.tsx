import { useState } from "react";
import toast from "react-hot-toast";
import {
  centredArea,
  CropArea,
  cropToFile,
  hasProductShape,
  loadImage,
} from "./productImage";
import ProductImageCropDialog from "./ProductImageCropDialog";

interface Job {
  image: HTMLImageElement;
  progress?: string;
  finish: (area: CropArea | null) => void;
}

/**
 * Turns picked photos into 2:3 product images. Photos of that shape are only
 * resized; the others open the crop dialog one by one. Skipped or unreadable
 * photos are left out of the result.
 */
export const useProductImageCrop = () => {
  const [job, setJob] = useState<Job | null>(null);

  const cropFiles = async (files: File[]) => {
    const cropped: File[] = [];
    for (const [index, file] of files.entries()) {
      let image: HTMLImageElement | undefined;
      try {
        image = await loadImage(file);
        const loaded = image;
        const area = hasProductShape(loaded)
          ? centredArea(loaded)
          : await new Promise<CropArea | null>((finish) =>
              setJob({
                image: loaded,
                finish,
                progress:
                  files.length > 1 ? `${index + 1} of ${files.length}` : undefined,
              }),
            );
        if (area) cropped.push(await cropToFile(loaded, area, file.name));
      } catch {
        toast.error(`${file.name} could not be read`);
      } finally {
        setJob(null);
        if (image) URL.revokeObjectURL(image.src);
      }
    }
    return cropped;
  };

  const cropDialog = job ? (
    <ProductImageCropDialog
      key={job.image.src}
      image={job.image}
      progress={job.progress}
      onCrop={job.finish}
      onSkip={() => job.finish(null)}
    />
  ) : null;

  return { cropFiles, cropDialog };
};

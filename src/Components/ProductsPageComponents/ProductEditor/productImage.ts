/**
 * Every product photo is a 2:3 portrait, so a saree shows from the drape to the
 * hem. The storefront's cards and gallery use the same shape: change both.
 */
export const PRODUCT_IMAGE = { width: 1200, height: 1800, minWidth: 800 };
export const PRODUCT_IMAGE_CLASS = "aspect-[2/3]";
const RATIO = PRODUCT_IMAGE.width / PRODUCT_IMAGE.height;

/** Part of the photo to keep, in its own pixels. */
export interface CropArea {
  x: number;
  y: number;
  width: number;
}

export const loadImage = (file: File) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => {
      URL.revokeObjectURL(image.src);
      reject(new Error("The image could not be read"));
    };
    image.src = URL.createObjectURL(file);
  });

/** Already 2:3, give or take a pixel or two. */
export const hasProductShape = ({ naturalWidth, naturalHeight }: HTMLImageElement) =>
  Math.abs(naturalWidth / naturalHeight - RATIO) < 0.01;

/** The largest 2:3 area in the middle of the photo. */
export const centredArea = (image: HTMLImageElement): CropArea => {
  const width = Math.min(image.naturalWidth, image.naturalHeight * RATIO);
  return {
    x: (image.naturalWidth - width) / 2,
    y: (image.naturalHeight - width / RATIO) / 2,
    width,
  };
};

/** Cuts the area out as a JPEG of at most 1200 × 1800; never enlarges. */
export const cropToFile = async (
  image: HTMLImageElement,
  area: CropArea,
  name: string,
) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.min(PRODUCT_IMAGE.width, Math.round(area.width));
  canvas.height = Math.round(canvas.width / RATIO);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("The image could not be cropped");
  context.imageSmoothingQuality = "high";
  // JPEG has no transparency; without this it turns black.
  context.fillStyle = "white";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(
    image,
    area.x,
    area.y,
    area.width,
    area.width / RATIO,
    0,
    0,
    canvas.width,
    canvas.height,
  );
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.92),
  );
  if (!blob) throw new Error("The image could not be cropped");
  return new File([blob], `${name.replace(/\.[^.]+$/, "")}.jpg`, {
    type: "image/jpeg",
  });
};

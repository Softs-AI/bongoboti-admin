import { Alert, Button, Dialog, IconButton } from "@/Components/ui";
import { KeyboardEvent, PointerEvent, useRef, useState } from "react";
import { FiMinus, FiPlus } from "react-icons/fi";
import {
  centredArea,
  CropArea,
  PRODUCT_IMAGE,
  PRODUCT_IMAGE_CLASS,
} from "./productImage";

/** Width of the frame in CSS pixels; `w-60` below. */
const FRAME_WIDTH = 240;
const MAX_ZOOM = 4;
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

interface Props {
  image: HTMLImageElement;
  /** "2 of 5" while several photos are cropped one after the other. */
  progress?: string;
  onCrop: (area: CropArea) => void;
  onSkip: () => void;
}

/** Frame the part of a photo that becomes the 2:3 product image. */
const ProductImageCropDialog = ({ image, progress, onCrop, onSkip }: Props) => {
  const widest = centredArea(image).width;
  const [area, setArea] = useState<CropArea>(() => centredArea(image));
  const drag = useRef<{ x: number; y: number; area: CropArea } | null>(null);
  const zoom = widest / area.width;
  const scale = FRAME_WIDTH / area.width;

  /** Keeps the frame inside the photo. */
  const place = (x: number, y: number, width: number) => {
    const height = (width * PRODUCT_IMAGE.height) / PRODUCT_IMAGE.width;
    setArea({
      x: Math.max(0, Math.min(x, image.naturalWidth - width)),
      y: Math.max(0, Math.min(y, image.naturalHeight - height)),
      width,
    });
  };

  /** Zooms around the middle of the frame. */
  const zoomTo = (value: number) => {
    const width = widest / Math.max(1, Math.min(value, MAX_ZOOM));
    const shift = (area.width - width) / 2;
    place(area.x + shift, area.y + shift * 1.5, width);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, area };
  };
  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    if (!start) return;
    place(
      start.area.x - (event.clientX - start.x) / scale,
      start.area.y - (event.clientY - start.y) / scale,
      start.area.width,
    );
  };
  const endDrag = () => {
    drag.current = null;
  };
  const handleKeyDown = (event: KeyboardEvent) => {
    const arrow = ARROWS[event.key];
    if (!arrow) return;
    event.preventDefault();
    const step = area.width / 20;
    place(area.x + arrow[0] * step, area.y + arrow[1] * step, area.width);
  };

  return (
    <Dialog
      open
      onClose={onSkip}
      dismissible={false}
      size="sm"
      title={progress ? `Crop photo ${progress}` : "Crop photo"}
      description="Drag the photo so the whole product sits in the frame."
      footer={
        <>
          <Button onClick={onSkip}>{progress ? "Skip photo" : "Cancel"}</Button>
          <Button variant="primary" onClick={() => onCrop(area)}>
            Use photo
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-center gap-4">
        <div
          role="group"
          tabIndex={0}
          aria-label="Photo position. Use the arrow keys to move it."
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={handleKeyDown}
          className={`relative w-60 shrink-0 cursor-grab touch-none overflow-hidden rounded-md bg-gray-100 outline-none select-none focus-visible:ring-3 focus-visible:ring-brand-600/30 active:cursor-grabbing ${PRODUCT_IMAGE_CLASS}`}
        >
          <img
            src={image.src}
            alt=""
            draggable={false}
            className="absolute top-0 left-0 max-w-none origin-top-left"
            style={{
              width: image.naturalWidth * scale,
              height: image.naturalHeight * scale,
              transform: `translate(${-area.x * scale}px, ${-area.y * scale}px)`,
            }}
          />
        </div>
        <div className="flex items-center gap-3">
          <IconButton
            label="Zoom out"
            size="md"
            disabled={zoom <= 1.001}
            onClick={() => zoomTo(zoom - 0.25)}
          >
            <FiMinus aria-hidden className="size-4" />
          </IconButton>
          <span
            aria-live="polite"
            className="w-12 text-center text-sm text-gray-600 tabular-nums"
          >
            {Math.round(zoom * 100)}%
          </span>
          <IconButton
            label="Zoom in"
            size="md"
            disabled={zoom >= MAX_ZOOM - 0.001}
            onClick={() => zoomTo(zoom + 0.25)}
          >
            <FiPlus aria-hidden className="size-4" />
          </IconButton>
        </div>
        {area.width < PRODUCT_IMAGE.minWidth ? (
          <Alert tone="warning">
            This part is only {Math.round(area.width)} px wide and may look
            blurry. Zoom out or use a larger photo.
          </Alert>
        ) : null}
      </div>
    </Dialog>
  );
};

export default ProductImageCropDialog;

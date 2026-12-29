"use client";

import { useId, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { Button } from "@/components/ui/button";

type ImageCropperProps = {
  image: string;
  onCropComplete: (area: Area) => void;
  aspect?: number;
  label?: string;
  description?: string;
};

export function ImageCropper({
  image,
  onCropComplete,
  aspect = 1,
  label = "Crop image",
  description = "Drag the image to position it, then adjust the zoom before applying the crop.",
}: ImageCropperProps) {
  const zoomId = useId();
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 1;

  return (
    <section aria-label={label} className="min-w-0 space-y-3">
      <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
      <div
        role="group"
        aria-label="Image crop area"
        className="relative h-64 overflow-hidden rounded-xl bg-slate-950 sm:h-72"
      >
        <Cropper
          image={image}
          crop={crop}
          zoom={zoom}
          aspect={safeAspect}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, pixels) => setArea(pixels)}
        />
      </div>
      <div className="flex min-w-0 items-center gap-3 text-sm">
        <label htmlFor={zoomId} className="shrink-0 font-medium">Zoom</label>
        <input
          id={zoomId}
          aria-label="Zoom level"
          aria-valuetext={`${zoom.toFixed(1)} times`}
          className="h-11 min-w-0 w-full cursor-pointer accent-primary"
          type="range"
          min={1}
          max={3}
          step={0.1}
          value={zoom}
          onChange={(event) => setZoom(Number(event.target.value))}
        />
        <output htmlFor={zoomId} className="w-12 shrink-0 text-right tabular-nums text-muted-foreground">
          {zoom.toFixed(1)}×
        </output>
      </div>
      <div className="flex justify-end">
        <Button type="button" disabled={!area} onClick={() => area && onCropComplete(area)}>
          Use cropped image
        </Button>
      </div>
    </section>
  );
}

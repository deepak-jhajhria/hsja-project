"use client";

import { useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { Button } from "@/components/ui/button";

export function ImageCropper({
  image,
  onCropComplete,
  aspect = 1,
}: {
  image: string;
  onCropComplete: (area: Area) => void;
  aspect?: number;
}) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);

  return (
    <div className="space-y-3">
      <div className="relative h-72 overflow-hidden rounded-lg bg-slate-950">
        <Cropper
          image={image}
          crop={crop}
          zoom={zoom}
          aspect={aspect}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, pixels) => setArea(pixels)}
        />
      </div>
      <label className="flex items-center gap-3 text-sm">
        <span className="shrink-0">Zoom</span>
        <input className="w-full" type="range" min={1} max={3} step={0.1} value={zoom} onChange={(event) => setZoom(Number(event.target.value))} />
      </label>
      <div className="flex justify-end">
        <Button type="button" disabled={!area} onClick={() => area && onCropComplete(area)}>Use cropped image</Button>
      </div>
    </div>
  );
}

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Crop } from "./useSignup";

export function cropStyle(c: Crop): CSSProperties {
  return {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    transform: `translate(${c.x}%, ${c.y}%) scale(${c.zoom})`,
    transformOrigin: "center",
    userSelect: "none",
    pointerEvents: "none",
  };
}

/** Drag-and-drop or click-to-choose. Calls onFile with an object URL. */
export function DropZone({ onFile, className, children }: { onFile: (src: string) => void; className?: string; children: (over: boolean) => ReactNode }) {
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const take = (f?: File | null) => {
    if (f && f.type.startsWith("image/")) onFile(URL.createObjectURL(f));
  };
  return (
    <div
      className={className}
      data-over={over || undefined}
      role="button"
      tabIndex={0}
      aria-label="Add a photo: drag one here or press Enter to choose a file"
      onClick={() => input.current?.click()}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), input.current?.click())}
      onDragOver={(e) => (e.preventDefault(), setOver(true))}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => (e.preventDefault(), setOver(false), take(e.dataTransfer.files?.[0]))}
    >
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => take(e.target.files?.[0])} />
      {children(over)}
    </div>
  );
}

/** Pan with the pointer, zoom with the slider. Shape is set by the frame's CSS. */
export function Cropper({ src, frameClass, sliderClass, onChange }: { src: string; frameClass: string; sliderClass?: string; onChange: (c: Crop) => void }) {
  const [crop, setCrop] = useState<Crop>({ src, zoom: 1.2, x: 0, y: 0 });
  const drag = useRef<{ px: number; py: number; x: number; y: number; w: number } | null>(null);
  const update = (c: Crop) => {
    const lim = ((c.zoom - 1) / 2) * 100;
    const next = { ...c, x: Math.max(-lim, Math.min(lim, c.x)), y: Math.max(-lim, Math.min(lim, c.y)) };
    setCrop(next);
    onChange(next);
  };
  return (
    <>
      <div
        className={frameClass}
        style={{ overflow: "hidden", cursor: "grab", touchAction: "none" }}
        onPointerDown={(e) => {
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          drag.current = { px: e.clientX, py: e.clientY, x: crop.x, y: crop.y, w: e.currentTarget.clientWidth };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          update({ ...crop, x: d.x + ((e.clientX - d.px) / d.w) * 100, y: d.y + ((e.clientY - d.py) / d.w) * 100 });
        }}
        onPointerUp={() => (drag.current = null)}
        tabIndex={0}
        aria-label="Photo crop. Drag to move, or use the arrow keys."
        onKeyDown={(e) => {
          const s = 3;
          const m: Record<string, [number, number]> = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] };
          if (m[e.key]) (e.preventDefault(), update({ ...crop, x: crop.x + m[e.key][0], y: crop.y + m[e.key][1] }));
        }}
      >
        <img src={src} alt="" draggable={false} style={cropStyle(crop)} />
      </div>
      <input
        className={sliderClass}
        type="range"
        min={1}
        max={3}
        step={0.01}
        value={crop.zoom}
        aria-label="Zoom"
        onChange={(e) => update({ ...crop, zoom: Number(e.target.value) })}
      />
    </>
  );
}

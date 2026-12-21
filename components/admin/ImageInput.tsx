"use client";

import { useRef, useState } from "react";

const MAX_SIDE = 1600;

// Shrinks big phone photos in the browser before they are uploaded.
export default function ImageInput({ current }: { current?: string | null }) {
  const ref = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(current ?? null);
  const [note, setNote] = useState("");

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setNote("");
    try {
      const bmp = await createImageBitmap(file);
      const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
      const w = Math.round(bmp.width * scale);
      const h = Math.round(bmp.height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("no canvas");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(bmp, 0, 0, w, h);
      const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.85));
      if (!blob) throw new Error("no blob");
      const small = new File([blob], "photo.jpg", { type: "image/jpeg" });
      const dt = new DataTransfer();
      dt.items.add(small);
      if (ref.current) ref.current.files = dt.files;
      setPreview(URL.createObjectURL(small));
      setNote(`Photo resized to ${Math.round(small.size / 1024)} KB.`);
    } catch {
      // Keep the original file if resizing is not possible.
      setPreview(URL.createObjectURL(file));
    }
  }

  return (
    <div className="field">
      Photo
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="Product preview" className="preview" />
      )}
      <input ref={ref} type="file" name="image" accept="image/jpeg,image/png,image/webp" onChange={onChange} />
      {note && <span className="small muted">{note}</span>}
      <span className="small muted">Square photos on a plain background look best. Leave empty to keep the current photo.</span>
    </div>
  );
}

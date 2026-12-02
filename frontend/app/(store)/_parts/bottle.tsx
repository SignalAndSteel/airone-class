"use client";

import Image from "next/image";
import { createContext, useContext, type ReactNode } from "react";
import { scentId, scentName, type DraftScent } from "./catalog";
import { Vessel } from "./vessel";

/**
 * Bottle photography. Drop a file named after the scent into `frontend/public/airone/`, for example
 * `scent-boutique-no-01.png` (also .jpg or .webp), and every design shows it in place of the drawn bottle.
 * The store layout reads that folder on the server and passes the file names down through this context.
 */
const PhotosContext = createContext<Record<string, string>>({});

export function PhotosProvider({ photos, children }: { photos: Record<string, string>; children: ReactNode }) {
  return <PhotosContext.Provider value={photos}>{children}</PhotosContext.Provider>;
}

/** Bottle photos by scent id (`boutique-no-01`). Portalled drawers still see this context. */
export function usePhotos(): Record<string, string> {
  return useContext(PhotosContext);
}

/** The scent's photograph when there is one, otherwise the drawn stand-in. */
export function Bottle({
  scent,
  height = 220,
  dark = false,
  fill = false,
}: {
  scent: DraftScent;
  height?: number;
  dark?: boolean;
  /** Fill a positioned parent, so the bottle scales with its tile. */
  fill?: boolean;
}) {
  const photo = useContext(PhotosContext)[scentId(scent)];
  if (!photo) return <Vessel tone={scent.tone} height={height} dark={dark} />;
  if (fill) {
    return (
      <Image
        src={photo}
        alt={`${scentName(scent)} refill bottle`}
        fill
        sizes="(min-width: 1024px) 280px, 70vw"
        className="object-contain mix-blend-multiply"
      />
    );
  }
  return (
    <div className="relative" style={{ height, width: Math.round(height * 0.8) }}>
      <Image
        src={photo}
        alt={`${scentName(scent)} refill bottle`}
        fill
        sizes={`${Math.round(height * 0.8)}px`}
        className="object-contain drop-shadow-[0_24px_30px_rgba(12,10,7,0.35)]"
      />
    </div>
  );
}

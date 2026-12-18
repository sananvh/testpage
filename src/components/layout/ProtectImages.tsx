"use client";

import { useEffect } from "react";

/**
 * Public site only: no "Save image" menu and no dragging for photos, document pages and the hero art.
 * Text, links and forms keep the normal right-click menu; the PDFs stay downloadable.
 * (A deterrent, not protection: anything shown in a browser can still be saved another way.)
 */
const PROTECTED = "img, picture, video, canvas, svg image";

export default function ProtectImages() {
  useEffect(() => {
    const block = (e: Event) => {
      if ((e.target as Element | null)?.closest?.(PROTECTED)) e.preventDefault();
    };
    document.documentElement.dataset.protectImages = "";
    document.addEventListener("contextmenu", block);
    document.addEventListener("dragstart", block);
    return () => {
      delete document.documentElement.dataset.protectImages;
      document.removeEventListener("contextmenu", block);
      document.removeEventListener("dragstart", block);
    };
  }, []);
  return null;
}

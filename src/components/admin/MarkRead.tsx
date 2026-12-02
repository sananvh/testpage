"use client";

import { useEffect, useRef } from "react";

/**
 * Marks a submission / AI chat as read once it has been shown to the admin.
 * The page itself only reads (a GET render never changes data); this runs the
 * server action from the browser after the page has loaded.
 */
export default function MarkRead({ action, id }: { action: (id: number) => Promise<void>; id: number }) {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    action(id).catch(() => {});
  }, [action, id]);
  return null;
}

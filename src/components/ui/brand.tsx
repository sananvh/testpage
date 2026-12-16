import { Fragment, type ReactNode } from "react";

/**
 * Keeps the brand name's dotless capital I when a label is shown in capitals:
 * with lang="az", CSS text-transform turns "i" into "İ" ("CYBERPOİNT").
 */
export function brandSafe(text: ReactNode): ReactNode {
  if (typeof text !== "string" || !/cyberpoint/i.test(text)) return text;
  // One wrapper, so flex containers (.eyebrow) keep the label as a single item.
  return (
    <span>
      {text.split(/(cyberpoint)/i).map((part, i) =>
        /^cyberpoint$/i.test(part) ? (
          <span key={i} lang="en">
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </span>
  );
}

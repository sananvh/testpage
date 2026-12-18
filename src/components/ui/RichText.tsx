import { Fragment } from "react";

/**
 * Renders admin-edited plain text safely (no HTML):
 * blank line = new paragraph, "- " = bullet, "## " = heading, URLs become links,
 * a block of "![caption](/news/photo.jpg)" lines = photo gallery (site images only).
 */
const IMAGE_RE = /^!\[([^\]]*)\]\((\/(?:news|uploads)\/[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)*)\)$/;

function photo(row: string) {
  const m = IMAGE_RE.exec(row);
  return m && !m[2].includes("..") ? { caption: m[1].trim(), src: m[2] } : null;
}

function linkify(text: string) {
  const parts = text.split(/(https?:\/\/[^\s)]+)/g);
  return parts.map((p, i) =>
    /^https?:\/\//.test(p) ? (
      <a key={i} href={p} target="_blank" rel="noreferrer">
        {p}
      </a>
    ) : (
      <Fragment key={i}>{p}</Fragment>
    ),
  );
}

export default function RichText({ text, className = "prose" }: { text: string; className?: string }) {
  const blocks = text
    .replace(/\r/g, "")
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean)
    // A "## " heading takes only its own line; anything right under it is a block of its own.
    .flatMap((b) => {
      const nl = b.indexOf("\n");
      return b.startsWith("## ") && nl > 0 ? [b.slice(0, nl), b.slice(nl + 1).trim()] : [b];
    });
  return (
    <div className={className}>
      {blocks.map((block, i) => {
        const rows = block.split("\n").map((r) => r.trim()).filter(Boolean);
        const bullets = rows.filter((r) => /^[-•]\s+/.test(r));
        if (block.startsWith("## ")) return <h2 key={i}>{block.slice(3)}</h2>;
        const photos = rows.map(photo);
        if (photos.every(Boolean)) {
          return (
            <div key={i} className="prose-gallery">
              {photos.map((ph, j) => (
                <figure key={j}>
                  <a href={ph!.src} data-lb data-caption={ph!.caption} aria-haspopup="dialog">
                    <img src={ph!.src} alt={ph!.caption} loading="lazy" decoding="async" />
                  </a>
                  {ph!.caption && <figcaption>{ph!.caption}</figcaption>}
                </figure>
              ))}
            </div>
          );
        }
        if (bullets.length && bullets.length === rows.length) {
          return (
            <ul key={i}>
              {rows.map((r, j) => (
                <li key={j}>{linkify(r.replace(/^[-•]\s+/, ""))}</li>
              ))}
            </ul>
          );
        }
        if (bullets.length) {
          const lead = rows.filter((r) => !/^[-•]\s+/.test(r));
          return (
            <Fragment key={i}>
              {lead.map((l, j) => (
                <p key={`p${j}`}>{linkify(l)}</p>
              ))}
              <ul>
                {bullets.map((r, j) => (
                  <li key={j}>{linkify(r.replace(/^[-•]\s+/, ""))}</li>
                ))}
              </ul>
            </Fragment>
          );
        }
        return <p key={i}>{linkify(rows.join(" "))}</p>;
      })}
    </div>
  );
}

/** Client-safe blog body → HTML (no fs/prisma). */

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/'/g, "&#39;");
}

function youtubeEmbedUrl(url) {
  const value = String(url || "").trim();
  if (!value) return "";
  try {
    const parsed = new URL(value);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id ? `https://www.youtube.com/embed/${id}` : "";
    }
    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      if (parsed.pathname.startsWith("/embed/")) return `https://www.youtube.com${parsed.pathname}`;
      const id = parsed.searchParams.get("v");
      if (id) return `https://www.youtube.com/embed/${id}`;
      const parts = parsed.pathname.split("/").filter(Boolean);
      if (parts[0] === "shorts" && parts[1]) return `https://www.youtube.com/embed/${parts[1]}`;
    }
  } catch {
    return "";
  }
  return "";
}

function vimeoEmbedUrl(url) {
  const value = String(url || "").trim();
  const match = value.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  return match ? `https://player.vimeo.com/video/${match[1]}` : "";
}

function renderInlineImage(src, alt = "", width = "", height = "") {
  const url = String(src || "").trim();
  if (!url) return "";
  const caption = String(alt || "").trim();
  const w = Number(width) > 0 ? Math.round(Number(width)) : 0;
  const h = Number(height) > 0 ? Math.round(Number(height)) : 0;
  const sizeAttrs = `${w ? ` width="${w}"` : ""}${h ? ` height="${h}"` : ""}`;
  const sizeStyle =
    w || h
      ? ` style="${[
          w ? `width:min(100%,${w}px)` : "width:auto;max-width:100%",
          h ? `height:${h}px` : "height:auto",
          "object-fit:contain"
        ].join(";")}"`
      : "";
  const sizedClass = w || h ? " is-sized" : "";
  return `<figure class="post-inline-media${sizedClass}">
  <img src="${escapeAttr(url)}" alt="${escapeAttr(caption || "Blog image")}" loading="lazy"${sizeAttrs}${sizeStyle}>
  ${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ""}
</figure>`;
}

function renderInlineVideo(src, caption = "") {
  const url = String(src || "").trim();
  if (!url) return "";
  const embed = youtubeEmbedUrl(url) || vimeoEmbedUrl(url);
  const label = String(caption || "").trim();
  if (embed) {
    return `<figure class="post-inline-media post-inline-video">
  <div class="post-video-frame">
    <iframe src="${escapeAttr(embed)}" title="${escapeAttr(label || "Video")}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe>
  </div>
  ${label ? `<figcaption>${escapeHtml(label)}</figcaption>` : ""}
</figure>`;
  }

  const isFile = /\.(mp4|webm|ogg|mov)(\?|$)/i.test(url);
  if (isFile) {
    return `<figure class="post-inline-media post-inline-video">
  <video controls preload="metadata" playsinline src="${escapeAttr(url)}"></video>
  ${label ? `<figcaption>${escapeHtml(label)}</figcaption>` : ""}
</figure>`;
  }
  return `<p><a href="${escapeAttr(url)}" target="_blank" rel="noopener">${escapeHtml(label || url)}</a></p>`;
}

function convertMediaBlock(block) {
  const trimmed = String(block || "").trim();
  if (!trimmed) return "";

  const videoMatch = trimmed.match(/^!video\[([^\]]*)\]\(([^)\s]+)\)\s*$/i);
  if (videoMatch) return renderInlineVideo(videoMatch[2], videoMatch[1]);

  const imageMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+=(\d+)x(\d+))?\)\s*$/);
  if (imageMatch) return renderInlineImage(imageMatch[2], imageMatch[1], imageMatch[3], imageMatch[4]);

  if (/^https?:\/\/(www\.)?(youtube\.com|youtu\.be|vimeo\.com)\S*$/i.test(trimmed)) {
    return renderInlineVideo(trimmed, "");
  }

  return null;
}

/** Plain text / light markdown → HTML. Mid-body image/video lines + raw HTML supported. */
export function bodyToHtml(body) {
  const raw = String(body || "").trim();
  if (!raw) return "";

  // Fully authored HTML (legacy posts) — keep as-is.
  if (/<(article|section|div|p|h[1-6]|ul|ol|figure)\b/i.test(raw) && !/^!\[|^!video\[/m.test(raw)) {
    return raw;
  }

  return raw
    .split(/\n{2,}/)
    .map((block) => {
      const media = convertMediaBlock(block);
      if (media) return media;

      const trimmed = block.trim();
      if (/^<(figure|div|p|h[1-6]|ul|ol|iframe|video)\b/i.test(trimmed)) return trimmed;

      const lines = block
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
      if (!lines.length) return "";

      if (lines.every((line) => /^[-*•]\s+/.test(line))) {
        return `<ul>${lines
          .map((line) => `<li>${escapeHtml(line.replace(/^[-*•]\s+/, ""))}</li>`)
          .join("")}</ul>`;
      }

      if (/^###\s+/.test(lines[0])) {
        const heading = escapeHtml(lines[0].replace(/^###\s+/, ""));
        const rest = lines.slice(1);
        return `<h3>${heading}</h3>${rest.length ? `<p>${escapeHtml(rest.join(" "))}</p>` : ""}`;
      }

      if (/^##\s+/.test(lines[0])) {
        const heading = escapeHtml(lines[0].replace(/^##\s+/, ""));
        const rest = lines.slice(1);
        return `<h2>${heading}</h2>${
          rest.length ? `<p>${escapeHtml(rest.join(" "))}</p>` : ""
        }`;
      }

      return `<p>${escapeHtml(lines.join(" "))}</p>`;
    })
    .filter(Boolean)
    .join("\n");
}

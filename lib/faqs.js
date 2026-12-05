import { prisma } from "./prisma";

export function serializeFaq(row) {
  return {
    id: row.id,
    question: row.question,
    answer: row.answer,
    category: row.category || "general",
    sortOrder: row.sortOrder || 0,
    status: row.status,
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null
  };
}

export async function listPublishedFaqs() {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return [];
    const rows = await prisma.faq.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ sortOrder: "asc" }, { question: "asc" }]
    });
    return rows.map(serializeFaq);
  } catch (error) {
    console.error("published faqs load failed", error);
    return [];
  }
}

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

function renderFaqItem(faq, index) {
  const category = escapeAttr(faq.category || "general");
  const search = escapeAttr(`${faq.question} ${faq.answer} ${faq.category || ""}`.toLowerCase());
  const popular = index < 5 ? ' data-popular="1"' : "";
  return `<details class="help-item faq"${popular} data-category="${category}" data-search="${search}">
              <summary>${escapeHtml(faq.question)} <span class="plus" aria-hidden="true"></span></summary>
              <p>${escapeHtml(faq.answer)}</p>
            </details>`;
}

export function applyFaqsToHtml(html, faqs) {
  if (!faqs?.length) return html;
  const items = faqs.map((faq, index) => renderFaqItem(faq, index)).join("\n");
  return html.replace(
    /(<div class="help-accordion faq-list">)([\s\S]*?)(<\/div>)/i,
    `$1\n${items}\n          $3`
  );
}

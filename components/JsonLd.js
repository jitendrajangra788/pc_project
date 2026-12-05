import { parseSchemaJson } from "@/lib/seo";

export default function JsonLd({ data }) {
  let payload = data;
  if (typeof data === "string") payload = parseSchemaJson(data);
  if (!payload) return null;
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }} />
  );
}

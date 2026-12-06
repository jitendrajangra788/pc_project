import { GET as rssGet } from "../rss.xml/route";

export const dynamic = "force-dynamic";
export const revalidate = 300;

export async function GET(request) {
  return rssGet(request);
}

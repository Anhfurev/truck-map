import { UPSTREAM_API_BASE_URL } from "@/lib/config";

export async function GET() {
  const res = await fetch(`${UPSTREAM_API_BASE_URL}/api/gps/data`, {
    cache: "no-store",
  });
  const data = await res.json();
  return Response.json(data);
}

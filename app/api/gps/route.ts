import { UPSTREAM_API_BASE_URL } from "@/lib/config";

export async function GET(req: Request) {
  const token = req.headers.get("authorization");
  const res = await fetch(`${UPSTREAM_API_BASE_URL}/api/gps/data`, {
    headers: {
      Authorization: token || "",
    },
  });
  const data = await res.json();
  return Response.json(data);
}

export async function GET(req: Request) {
  const token = req.headers.get("authorization");
  const res = await fetch("https://ai-tos.mn/api/gps/data", {
    headers: {
      Authorization: token || "",
    },
  });
  const data = await res.json();
  return Response.json(data);
}

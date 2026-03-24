export async function GET() {
  const res = await fetch("https://ai-tos.mn/api/gps/data", {
    cache: "no-store",
  });
  const data = await res.json();
  return Response.json(data);
}

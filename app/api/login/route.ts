import { UPSTREAM_API_BASE_URL } from "@/lib/config";

type LoginBody = {
  email?: string;
  username?: string;
  password?: string;
};

export async function POST(req: Request) {
  const body = ((await req.json().catch(() => ({}))) ?? {}) as LoginBody;
  const username =
    body.username ?? body.email ?? process.env.DEFAULT_LOGIN_EMAIL ?? "";
  const password = body.password ?? process.env.DEFAULT_LOGIN_PASSWORD ?? "";

  if (!username || !password) {
    return Response.json(
      { error: "Missing login credentials" },
      { status: 500 },
    );
  }

  const res = await fetch(`${UPSTREAM_API_BASE_URL}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email: username, password }),
  });
  const data = await res.json().catch(() => null);

  return Response.json(data, { status: res.status });
}

import { NextRequest, NextResponse } from "next/server";
import { UPSTREAM_API_BASE_URL } from "@/lib/config";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const plateNo = searchParams.get("plateNo");

  if (!plateNo) {
    return NextResponse.json(
      { error: "Missing required query parameter: plateNo" },
      { status: 400 },
    );
  }

  try {
    const upstreamUrl = new URL(`${UPSTREAM_API_BASE_URL}/api/contracts`);
    // If backend supports server-side filtering, pass the plate to it.
    upstreamUrl.searchParams.set("plateNo", plateNo);

    const res = await fetch(upstreamUrl.toString(), {
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Upstream error: ${res.status}` },
        { status: 502 },
      );
    }

    const data = await res.json();

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch contracts" },
      { status: 500 },
    );
  }
}

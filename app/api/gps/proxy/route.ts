import { NextResponse } from "next/server";
import { UPSTREAM_API_BASE_URL } from "@/lib/config";

export async function GET() {
  try {
    const res = await fetch(`${UPSTREAM_API_BASE_URL}/api/gps/data/latest`);
    const data = await res.json();
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch data" },
      { status: 500 },
    );
  }
}

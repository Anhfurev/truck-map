import { NextResponse } from "next/server";

export async function GET() {
  try {
    const res = await fetch("https://ai-tos.mn/api/gps/data/latest");
    const data = await res.json();
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch data" },
      { status: 500 },
    );
  }
}

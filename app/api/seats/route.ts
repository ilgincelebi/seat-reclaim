import { NextResponse } from "next/server";
import { getSeats } from "@/lib/getSeats";


export async function GET() {
  try {
    const data = await getSeats();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "We couldn't load your seats. Please try again." }, { status: 500 });
  }
}

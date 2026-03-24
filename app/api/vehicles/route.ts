import { NextResponse } from 'next/server'
import { getVehicles } from '@/lib/mock-vehicles'

export async function GET() {
  const vehicles = getVehicles()
  return NextResponse.json(vehicles)
}

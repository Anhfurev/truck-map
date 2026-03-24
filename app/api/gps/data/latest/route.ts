import { NextResponse } from "next/server";

type BackendLatestGpsResponse = {
  success: boolean;
  data: Array<{
    gpsTrackingId: string;
    deviceId: string;
    carNumber: string;
    timestamp: string;
    latitude: string;
    longitude: string;
    speed: number;
    headingDegree?: number;
    other?: {
      ignitionStatus?: boolean;
    };
  }>;
};

type ContractRecord = {
  plateNo?: string;
  company?: string;
  phoneNumber?: string;
  phone?: string;
  contactPhone?: string;
};

function toNumber(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

function isOnline(timestamp: string, ignitionStatus?: boolean): boolean {
  if (typeof ignitionStatus === "boolean") return ignitionStatus;
  const t = new Date(timestamp).getTime();
  if (!Number.isFinite(t)) return false;
  return Date.now() - t <= 5 * 60 * 1000;
}

function normalizePlate(raw: string | undefined | null): string {
  if (!raw) return "";
  // Uppercase, strip spaces and hyphens so formats like "2551 УБУ" and "2551УБУ" match
  return raw.toString().toUpperCase().replace(/[\s-]/g, "");
}

export async function GET() {
  try {
    // 1) Fetch latest GPS data
    const res = await fetch("https://ai-tos.mn/api/gps/data/latest", {
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Upstream error: ${res.status}` },
        { status: 502 },
      );
    }

    const json = (await res.json()) as BackendLatestGpsResponse;
    const rows = Array.isArray(json?.data) ? json.data : [];

    // 2) Fetch all contracts once (server-side only) and build a lookup by plate
    const contractsRes = await fetch("https://ai-tos.mn/api/contracts", {
      cache: "no-store",
    });

    let contractsByPlate = new Map<string, ContractRecord>();

    if (contractsRes.ok) {
      const contractsJson = (await contractsRes.json()) as
        | ContractRecord[]
        | { data?: ContractRecord[] };

      const list = Array.isArray(contractsJson)
        ? contractsJson
        : Array.isArray(contractsJson?.data)
          ? contractsJson.data
          : [];

      list.forEach((c) => {
        const key = normalizePlate(c.plateNo);
        if (!key) return;
        // First one wins; if there are duplicates we just keep the first
        if (!contractsByPlate.has(key)) {
          contractsByPlate.set(key, c);
        }
      });
    }

    // 3) Join GPS rows with contract info
    const vehicles = rows.map((r) => {
      const online = isOnline(r.timestamp, r.other?.ignitionStatus);
      const plate = r.carNumber || r.deviceId || "—";
      const contract =
        contractsByPlate.get(normalizePlate(r.carNumber)) ?? null;

      const phone =
        contract?.phoneNumber ||
        contract?.phone ||
        contract?.contactPhone ||
        "";

      return {
        id: r.deviceId || r.gpsTrackingId,
        plateNumber: plate,
        driverName: plate,
        driverPhone: phone,
        contractCompany: contract?.company ?? "",
        vehicleType: "truck" as const,
        mileage: 0,
        speed: toNumber(r.speed),
        latitude: toNumber(r.latitude),
        longitude: toNumber(r.longitude),
        lastUpdate: r.timestamp,
        status: online ? ("online" as const) : ("offline" as const),
      };
    });

    return NextResponse.json(vehicles);
  } catch {
    return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 });
  }
}


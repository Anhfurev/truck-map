export interface Vehicle {
  id: string;
  plateNumber: string;
  driverName: string;
  driverPhone: string;
  contractCompany: string;
  vehicleType: "truck" | "van" | "pickup";
  mileage: number;
  speed: number;
  latitude: number;
  longitude: number;
  lastUpdate: string;
  status: "online" | "offline";
  destination?: string;
  estimatedArrival?: string;
}

export interface Notification {
  id: string;
  type: "alert" | "info" | "warning";
  title: string;
  message: string;
  vehicleId?: string;
  timestamp: string;
  read: boolean;
}

export type VehicleFilter = {
  status: "all" | "online" | "offline";
  speedRange: "all" | "stopped" | "moving" | "fast";
};

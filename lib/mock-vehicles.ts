import type { Vehicle, Notification } from "./types";

const driverNames = [
  "Бат-Эрдэнэ",
  "Саруул",
  "Тэмүүлэн",
  "Мөнхжин",
  "Энхтүвшин",
  "Номин",
  "Ганзориг",
  "Оюунчимэг",
  "Билгүүн",
  "Төгөлдөр",
  "Анужин",
  "Мягмарсүрэн",
  "Хүслэн",
  "Цэлмэг",
  "Оргил",
  "Дөлгөөн",
  "Жаргалсайхан",
  "Пүрэвсүрэн",
  "Содномдаржаа",
  "Эрдэнэсувд",
];

const destinations = [
  "Улаанбаатар логистикийн төв",
  "Амгалан агуулахын бүс",
  "Чингис хаан олон улсын нисэх буудал",
  "Дархан түгээлтийн төв",
  "Эрдэнэт ачаа шилжүүлэн төв",
  "Замын-Үүд гаалийн терминал",
  "Налайх үйлдвэрийн бүс",
  "Сонгинохайрхан агуулах",
  "Баянзүрхийн ложистик парк",
  "Сайншанд тээврийн зангилаа",
];

const contractCompanies = [
  "Таван Богд Ложистик",
  "АПУ Трейдинг",
  "МСМ Групп",
  "Моннис Логистик",
  "Шунхлай Тээвэр",
  "Номин Дистрибьюшн",
  "Тэсо Фүүдс",
  "Макс Эксим",
  "М Си Эс Кока-Кола",
  "Скай Ложистик",
];

const generatePlateNumber = (index: number): string => {
  const number = String(1000 + (index % 9000)).padStart(4, "0");
  return `${number}УНА`;
};

const generatePhoneNumber = (): string => {
  const prefixPool = ["88", "89", "90", "91", "94", "95", "96", "99"];
  const prefix = prefixPool[Math.floor(Math.random() * prefixPool.length)];
  const line = String(Math.floor(Math.random() * 1000000)).padStart(6, "0");
  return `+976 ${prefix}${line}`;
};

const mongoliaHubs = [
  { latitude: 47.9185, longitude: 106.9177 }, // Ulaanbaatar
  { latitude: 49.4867, longitude: 105.9228 }, // Darkhan
  { latitude: 49.027, longitude: 104.0443 }, // Erdenet
  { latitude: 48.0726, longitude: 114.5326 }, // Choibalsan
  { latitude: 43.5708, longitude: 104.425 }, // Dalanzadgad
  { latitude: 46.6829, longitude: 113.2791 }, // Sainshand
  { latitude: 47.7417, longitude: 107.0844 }, // Baganuur
  { latitude: 44.8824, longitude: 110.1163 }, // Choir
];

const MONGOLIA_BOUNDS = {
  minLat: 41.5,
  maxLat: 52.2,
  minLng: 87.5,
  maxLng: 119.9,
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const generateCoordinates = (index: number) => {
  const hub = mongoliaHubs[index % mongoliaHubs.length];
  const spread = 0.2;

  const offsetLat = (Math.random() - 0.5) * spread;
  const offsetLng = (Math.random() - 0.5) * spread;

  return {
    latitude: hub.latitude + offsetLat,
    longitude: hub.longitude + offsetLng,
  };
};

export const generateMockVehicles = (count: number = 50): Vehicle[] => {
  const vehicles: Vehicle[] = [];

  for (let i = 0; i < count; i++) {
    const coords = generateCoordinates(i);
    const isOnline = Math.random() > 0.15;
    const speed = isOnline ? Math.floor(Math.random() * 80) + 10 : 0;

    vehicles.push({
      id: `vehicle-${i + 1}`,
      plateNumber: generatePlateNumber(i),
      driverName: driverNames[i % driverNames.length],
      driverPhone: generatePhoneNumber(),
      contractCompany: contractCompanies[i % contractCompanies.length],
      vehicleType: "truck",
      mileage: Math.floor(Math.random() * 150000) + 10000,
      speed,
      latitude: coords.latitude,
      longitude: coords.longitude,
      lastUpdate: new Date(Date.now() - Math.random() * 300000).toISOString(),
      status: isOnline ? "online" : "offline",
      destination: isOnline
        ? destinations[Math.floor(Math.random() * destinations.length)]
        : undefined,
      estimatedArrival: isOnline
        ? new Date(Date.now() + Math.random() * 7200000).toISOString()
        : undefined,
    });
  }

  return vehicles;
};

let cachedVehicles: Vehicle[] | null = null;

export const getVehicles = (): Vehicle[] => {
  if (!cachedVehicles) {
    cachedVehicles = generateMockVehicles(50);
  }

  cachedVehicles = cachedVehicles.map((vehicle) => {
    if (vehicle.status === "online") {
      return {
        ...vehicle,
        latitude: clamp(
          vehicle.latitude + (Math.random() - 0.5) * 0.002,
          MONGOLIA_BOUNDS.minLat,
          MONGOLIA_BOUNDS.maxLat,
        ),
        longitude: clamp(
          vehicle.longitude + (Math.random() - 0.5) * 0.002,
          MONGOLIA_BOUNDS.minLng,
          MONGOLIA_BOUNDS.maxLng,
        ),
        speed: Math.max(
          0,
          Math.min(120, vehicle.speed + Math.floor((Math.random() - 0.5) * 20)),
        ),
        lastUpdate: new Date().toISOString(),
      };
    }
    return vehicle;
  });

  return cachedVehicles;
};

export const generateMockNotifications = (): Notification[] => {
  return [
    {
      id: "notif-1",
      type: "alert",
      title: "Хурдны анхааруулга",
      message:
        "AA-100 дугаартай тээвэр зөвшөөрөгдөх хурдыг хэтрүүллээ (95 км/ц)",
      vehicleId: "vehicle-1",
      timestamp: new Date(Date.now() - 300000).toISOString(),
      read: false,
    },
    {
      id: "notif-2",
      type: "warning",
      title: "Түлш багассан",
      message: "BC-102 дугаартай тээврийн түлш 20%-иас доош орлоо",
      vehicleId: "vehicle-3",
      timestamp: new Date(Date.now() - 600000).toISOString(),
      read: false,
    },
    {
      id: "notif-3",
      type: "info",
      title: "Хүргэлт дууссан",
      message: "CD-103 дугаартай тээвэр очих цэгтээ хүрлээ",
      vehicleId: "vehicle-4",
      timestamp: new Date(Date.now() - 900000).toISOString(),
      read: true,
    },
    {
      id: "notif-4",
      type: "alert",
      title: "Тээвэр офлайн боллоо",
      message: "EF-105 дугаартай тээвэр холбоо тасарлаа",
      vehicleId: "vehicle-6",
      timestamp: new Date(Date.now() - 1200000).toISOString(),
      read: true,
    },
    {
      id: "notif-5",
      type: "info",
      title: "Маршрут шинэчлэгдлээ",
      message: "GH-107 дугаартай тээврийн замнал оновчлогдож 15 минут хэмнэв",
      vehicleId: "vehicle-8",
      timestamp: new Date(Date.now() - 1800000).toISOString(),
      read: true,
    },
  ];
};

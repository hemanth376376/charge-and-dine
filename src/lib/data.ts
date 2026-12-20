export type VendorKind = "cafe" | "restaurant";
export type OrderStatus =
  | "placed"
  | "notified"
  | "accepted"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "rejected"
  | "cancelled";

export type Vendor = {
  id: string;
  name: string;
  kind: VendorKind;
  cuisine: string;
  rating: number;
  lat: number;
  lng: number;
  eta: number;
  image: string;
  address: string;
  active: boolean;
};

export type MenuItem = {
  id: string;
  vendorId: string;
  name: string;
  description: string;
  category: string;
  price: number;
  image: string;
  prepMinutes: number;
  available: boolean;
};

export type ParkingSpot = {
  id: string;
  stationId: string;
  label: string;
  occupied: boolean;
  lat: number;
  lng: number;
};

export type OrderItem = {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  instructions?: string;
};

export type OrderEvent = { status: OrderStatus; at: string; note?: string };

export type Order = {
  id: string;
  orderCode: string;
  otp: string;
  status: OrderStatus;
  vendorId: string;
  vendorName: string;
  source: VendorKind;
  vehiclePlate: string;
  vehicleColor: string;
  parkingSpot: string;
  stationName: string;
  createdAt: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  instructions: string;
  history: OrderEvent[];
  cancelReason?: string;
};

export const station = {
  id: "station-riverfront",
  name: "Voltway Riverfront",
  address: "88 Battery Avenue, San Francisco, CA",
  lat: 37.7749,
  lng: -122.4194,
};

const foodPhoto = (id: string, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

export const initialVendors: Vendor[] = [
  {
    id: "cafe-current",
    name: "Current Café",
    kind: "cafe",
    cuisine: "Coffee · Bakery · Bowls",
    rating: 4.9,
    lat: 37.7754,
    lng: -122.4188,
    eta: 12,
    image: foodPhoto("photo-1554118811-1e0d58224f24"),
    address: "Inside Voltway Riverfront",
    active: true,
  },
  {
    id: "restaurant-saffron",
    name: "Saffron & Stone",
    kind: "restaurant",
    cuisine: "Modern Mediterranean",
    rating: 4.8,
    lat: 37.779,
    lng: -122.4168,
    eta: 24,
    image: foodPhoto("photo-1547592180-85f173990554"),
    address: "14 Spear Street",
    active: true,
  },
  {
    id: "restaurant-nori",
    name: "Nori House",
    kind: "restaurant",
    cuisine: "Japanese · Sushi",
    rating: 4.7,
    lat: 37.7697,
    lng: -122.4142,
    eta: 29,
    image: foodPhoto("photo-1579871494447-9811cf80d66c"),
    address: "301 Folsom Street",
    active: true,
  },
  {
    id: "restaurant-verde",
    name: "Verde Kitchen",
    kind: "restaurant",
    cuisine: "Plant-forward · Salads",
    rating: 4.9,
    lat: 37.7818,
    lng: -122.4261,
    eta: 22,
    image: foodPhoto("photo-1512621776951-a57141f2eefd"),
    address: "700 Market Street",
    active: true,
  },
  {
    id: "restaurant-firefly",
    name: "Firefly Pizza Co.",
    kind: "restaurant",
    cuisine: "Wood-fired pizza",
    rating: 4.6,
    lat: 37.7668,
    lng: -122.4258,
    eta: 31,
    image: foodPhoto("photo-1579751626657-72bc17010498"),
    address: "59 Townsend Street",
    active: true,
  },
  {
    id: "restaurant-bao",
    name: "Little Bao Social",
    kind: "restaurant",
    cuisine: "Chinese · Dumplings",
    rating: 4.8,
    lat: 37.7825,
    lng: -122.4125,
    eta: 26,
    image: foodPhoto("photo-1563240236-1c4bb9b8b4e6"),
    address: "220 Drumm Street",
    active: true,
  },
  {
    id: "restaurant-outside",
    name: "Northstar Brasserie",
    kind: "restaurant",
    cuisine: "French · Bistro",
    rating: 4.5,
    lat: 37.833,
    lng: -122.411,
    eta: 48,
    image: foodPhoto("photo-1414235077428-338989a2e8c0"),
    address: "North Beach",
    active: true,
  },
];

const photo = {
  coffee: foodPhoto("photo-1461023058943-07fcbe16d735", 700),
  pastry: foodPhoto("photo-1509440159596-0249088772ff", 700),
  bowl: foodPhoto("photo-1512621776951-a57141f2eefd", 700),
  toast: foodPhoto("photo-1525351484163-7529414344d8", 700),
  sandwich: foodPhoto("photo-1553909489-cd47e0ef937f", 700),
  dessert: foodPhoto("photo-1563805042-7684c019e1cb", 700),
  salad: foodPhoto("photo-1540420773420-3366772f4999", 700),
  pasta: foodPhoto("photo-1473093295043-cdd812d0e601", 700),
  chicken: foodPhoto("photo-1532550907401-a500c9a57435", 700),
  sushi: foodPhoto("photo-1579871494447-9811cf80d66c", 700),
  ramen: foodPhoto("photo-1569718212165-3a8278d5f624", 700),
  pizza: foodPhoto("photo-1579751626657-72bc17010498", 700),
  bao: foodPhoto("photo-1563240236-1c4bb9b8b4e6", 700),
  dumplings: foodPhoto("photo-1566119781764-83d6b72838cb", 700),
  hummus: foodPhoto("photo-1577906096429-f73c2c312435", 700),
  salmon: foodPhoto("photo-1467003909585-2f8a72700288", 700),
  burger: foodPhoto("photo-1568901346375-23c9450c58cd", 700),
  fries: foodPhoto("photo-1573080496219-bb080dd4f877", 700),
  curry: foodPhoto("photo-1585937421612-70a008356fbe", 700),
  cake: foodPhoto("photo-1578985545062-69928b1d9587", 700),
};

const menuRows = [
  ["espresso", "cafe-current", "Double espresso", "Rich, locally roasted espresso.", "Coffee", 90, photo.coffee, 4],
  ["oat-latte", "cafe-current", "Honey oat latte", "Double shot, oat milk, wildflower honey.", "Coffee", 130, photo.coffee, 6],
  ["matcha", "cafe-current", "Iced matcha cloud", "Ceremonial matcha with vanilla cold foam.", "Coffee", 140, photo.coffee, 5],
  ["croissant", "cafe-current", "Almond croissant", "Flaky butter pastry, toasted almonds.", "Bakery", 110, photo.pastry, 3],
  ["avocado-toast", "cafe-current", "Avocado toast", "Sourdough, smashed avocado, chili crunch.", "Bakery", 240, photo.toast, 9],
  ["power-bowl", "cafe-current", "Green power bowl", "Quinoa, greens, avocado, tahini.", "Bowls", 300, photo.bowl, 10],
  ["blueberry-muffin", "cafe-current", "Blueberry oat muffin", "Baked this morning with wild blueberries.", "Bakery", 100, photo.pastry, 2],
  ["overnight-oats", "cafe-current", "Berry overnight oats", "Chia, oat milk, seasonal berries.", "Bowls", 180, photo.bowl, 5],
  ["hummus-plate", "restaurant-saffron", "Whipped hummus plate", "Warm pita, za'atar, olive oil.", "Mezze", 280, photo.hummus, 12],
  ["halloumi-bowl", "restaurant-saffron", "Crispy halloumi bowl", "Farro, grilled vegetables, lemon dressing.", "Mains", 380, photo.salad, 16],
  ["lemon-chicken", "restaurant-saffron", "Lemon herb chicken", "Roasted chicken, couscous, charred lemon.", "Mains", 460, photo.chicken, 19],
  ["olive-cake", "restaurant-saffron", "Olive oil cake", "Citrus cream, seasonal fruit.", "Dessert", 200, photo.cake, 6],
  ["salmon-roll", "restaurant-nori", "Salmon avocado roll", "Eight pieces, fresh Atlantic salmon.", "Sushi", 340, photo.sushi, 14],
  ["miso-ramen", "restaurant-nori", "Tonkotsu miso ramen", "Slow-simmered broth, chashu, soft egg.", "Mains", 420, photo.ramen, 18],
  ["edamame", "restaurant-nori", "Sea salt edamame", "Steamed young soybeans, flaky salt.", "Sides", 160, photo.salad, 6],
  ["salmon-don", "restaurant-nori", "Salmon donburi", "Sushi rice, salmon, cucumber, ponzu.", "Mains", 400, photo.salmon, 16],
  ["market-salad", "restaurant-verde", "Market greens", "Avocado, citrus, toasted seeds.", "Salads", 320, photo.salad, 11],
  ["roasted-pumpkin", "restaurant-verde", "Roasted pumpkin bowl", "Wild rice, pumpkin, greens, maple tahini.", "Bowls", 360, photo.bowl, 14],
  ["pesto-pasta", "restaurant-verde", "Basil pesto pasta", "Fresh rigatoni, basil, parmesan.", "Mains", 380, photo.pasta, 15],
  ["falafel-wrap", "restaurant-verde", "Garden falafel wrap", "Herb falafel, pickled cabbage, green tahini.", "Mains", 320, photo.sandwich, 12],
  ["margherita", "restaurant-firefly", "Margherita", "San Marzano tomato, mozzarella, basil.", "Pizza", 360, photo.pizza, 18],
  ["spicy-pepperoni", "restaurant-firefly", "Calabrian pepperoni", "Hot honey, fennel, mozzarella.", "Pizza", 440, photo.pizza, 19],
  ["truffle-fries", "restaurant-firefly", "Parmesan truffle fries", "Hand-cut potatoes, herbs, aioli.", "Sides", 220, photo.fries, 9],
  ["bao-duo", "restaurant-bao", "Char siu bao duo", "Pillowy buns, glazed pork, pickled cucumber.", "Bao", 260, photo.bao, 12],
  ["chicken-dumplings", "restaurant-bao", "Crispy chicken dumplings", "Six pieces, black vinegar dip.", "Dumplings", 300, photo.dumplings, 13],
  ["coconut-curry", "restaurant-bao", "Coconut curry rice bowl", "Golden curry, seasonal vegetables, jasmine rice.", "Mains", 380, photo.curry, 16],
  ["sesame-noodles", "restaurant-bao", "Chili sesame noodles", "Springy noodles, scallion, toasted sesame.", "Mains", 320, photo.pasta, 12],
  ["chocolate-torte", "restaurant-saffron", "Chocolate tahini torte", "Dark chocolate, sesame praline.", "Dessert", 220, photo.dessert, 7],
] as const;

export const initialMenu: MenuItem[] = menuRows.map(([id, vendorId, name, description, category, price, image, prepMinutes]) => ({
  id, vendorId, name, description, category, price, image, prepMinutes, available: true,
}));

export const initialSpots: ParkingSpot[] = Array.from({ length: 8 }, (_, index) => {
  const angle = (index / 8) * Math.PI * 2;
  return {
    id: `spot-${String(index + 1).padStart(2, "0")}`,
    stationId: station.id,
    label: `A${String(index + 1).padStart(2, "0")}`,
    occupied: false,
    lat: station.lat + Math.sin(angle) * 0.00048,
    lng: station.lng + Math.cos(angle) * 0.00058,
  };
});

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

export const initialOrders: Order[] = [
  {
    id: "demo-order-1",
    orderCode: "CD-2841",
    otp: "482913",
    status: "preparing",
    vendorId: "cafe-current",
    vendorName: "Current Café",
    source: "cafe",
    vehiclePlate: "EV 2048",
    vehicleColor: "Midnight blue",
    parkingSpot: "A03",
    stationName: station.name,
    createdAt: minutesAgo(17),
    items: [{ menuItemId: "oat-latte", name: "Honey oat latte", price: 130, quantity: 2 }],
    subtotal: 260,
    deliveryFee: 0,
    total: 260,
    instructions: "Please bring to the passenger side.",
    history: [
      { status: "placed", at: minutesAgo(17) },
      { status: "notified", at: minutesAgo(16) },
      { status: "accepted", at: minutesAgo(13) },
      { status: "preparing", at: minutesAgo(8) },
    ],
  },
  {
    id: "demo-order-2",
    orderCode: "CD-2840",
    otp: "615204",
    status: "ready",
    vendorId: "restaurant-nori",
    vendorName: "Nori House",
    source: "restaurant",
    vehiclePlate: "CA 8VOLT",
    vehicleColor: "Pearl white",
    parkingSpot: "A06",
    stationName: station.name,
    createdAt: minutesAgo(28),
    items: [{ menuItemId: "salmon-roll", name: "Salmon avocado roll", price: 340, quantity: 1 }],
    subtotal: 340,
    deliveryFee: 70,
    total: 410,
    instructions: "",
    history: [
      { status: "placed", at: minutesAgo(28) },
      { status: "notified", at: minutesAgo(27) },
      { status: "accepted", at: minutesAgo(25) },
      { status: "preparing", at: minutesAgo(20) },
      { status: "ready", at: minutesAgo(4) },
    ],
  },
  {
    id: "demo-order-3",
    orderCode: "CD-2837",
    otp: "937140",
    status: "out_for_delivery",
    vendorId: "restaurant-verde",
    vendorName: "Verde Kitchen",
    source: "restaurant",
    vehiclePlate: "EV 1209",
    vehicleColor: "Forest green",
    parkingSpot: "A01",
    stationName: station.name,
    createdAt: minutesAgo(42),
    items: [{ menuItemId: "market-salad", name: "Market greens", price: 320, quantity: 1 }],
    subtotal: 320,
    deliveryFee: 70,
    total: 390,
    instructions: "No cutlery, please.",
    history: [
      { status: "placed", at: minutesAgo(42) },
      { status: "notified", at: minutesAgo(41) },
      { status: "accepted", at: minutesAgo(38) },
      { status: "preparing", at: minutesAgo(32) },
      { status: "ready", at: minutesAgo(18) },
      { status: "out_for_delivery", at: minutesAgo(6) },
    ],
  },
  {
    id: "demo-order-4",
    orderCode: "CD-2832",
    otp: "250674",
    status: "delivered",
    vendorId: "restaurant-firefly",
    vendorName: "Firefly Pizza Co.",
    source: "restaurant",
    vehiclePlate: "CA 5AMP",
    vehicleColor: "Silver",
    parkingSpot: "A08",
    stationName: station.name,
    createdAt: minutesAgo(96),
    items: [{ menuItemId: "margherita", name: "Margherita", price: 360, quantity: 1 }],
    subtotal: 360,
    deliveryFee: 70,
    total: 430,
    instructions: "",
    history: [
      { status: "placed", at: minutesAgo(96) },
      { status: "notified", at: minutesAgo(95) },
      { status: "accepted", at: minutesAgo(91) },
      { status: "preparing", at: minutesAgo(81) },
      { status: "ready", at: minutesAgo(60) },
      { status: "out_for_delivery", at: minutesAgo(48) },
      { status: "delivered", at: minutesAgo(39) },
    ],
  },
];

export const orderStages: { status: OrderStatus; label: string }[] = [
  { status: "placed", label: "Order placed" },
  { status: "notified", label: "Vendor notified" },
  { status: "accepted", label: "Order accepted" },
  { status: "preparing", label: "Preparing food" },
  { status: "ready", label: "Ready for delivery" },
  { status: "out_for_delivery", label: "Out for delivery" },
  { status: "delivered", label: "Delivered" },
];

export function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const radians = (value: number) => (value * Math.PI) / 180;
  const dLat = radians(lat2 - lat1);
  const dLon = radians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

export type ServiceType = 'Moto' | 'Paquete' | 'Compras';

export type OrderStatusStep =
  | 'Repartidor en camino al recojo'
  | 'Pedido recogido'
  | 'En camino a la entrega'
  | 'Entregado';

export const ORDER_STATUS_STEPS: readonly OrderStatusStep[] = [
  'Repartidor en camino al recojo',
  'Pedido recogido',
  'En camino a la entrega',
  'Entregado',
];

export type FavoriteStatus = 'saved' | 'pending';

export interface DriverProfileData {
  id: string;
  name: string;
  initials: string;
  avatarColor: string;
  rating: number;
  vehicle: string;
  plate: string;
  etaMinutes: number;
  distanceKm: number;
  isOnline: boolean;
  ordersWithYou: number;
  isFavorite: boolean;
  favoriteStatus: FavoriteStatus;
  notifyWhenOnline?: boolean;
}

export interface ClientHistoryOrder {
  id: string;
  pickup: string;
  dropoff: string;
  date: string;
  price: number;
  status: string;
  driverName: string;
}

export interface AvailableDriverOrder {
  id: string;
  pickupDistrict: string;
  dropoffDistrict: string;
  pickupAddress: string;
  dropoffAddress: string;
  pickupDistanceKm: number;
  deliveryDistanceKm: number;
  price: number;
  tags: string[];
  description: string;
  senderPhone: string;
  receiverPhone: string;
  clientName: string;
  clientInitials: string;
  clientAvatarColor: string;
  clientRating: number;
  clientOrders: number;
}

export interface FavoriteRequestItem {
  id: string;
  clientName: string;
  clientInitials: string;
  driverId: string;
  driverName: string;
  message: string;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface WeeklyBarPoint {
  day: string;
  amount: number;
}

export const DEFAULT_ROUTE = {
  pickup: 'Av. Larco 345, Miraflores',
  dropoff: 'Calle Berlín 120, San Isidro',
  distanceKm: 6.0,
  initialOffer: 10.0,
} as const;

export const INITIAL_DRIVERS: DriverProfileData[] = [
  {
    id: 'drv-carlos',
    name: 'Carlos M.',
    initials: 'CM',
    avatarColor: '#1D4ED8',
    rating: 4.9,
    vehicle: 'Moto lineal',
    plate: 'ABC-482',
    etaMinutes: 3,
    distanceKm: 1.4,
    isOnline: true,
    ordersWithYou: 4,
    isFavorite: true,
    favoriteStatus: 'saved',
  },
  {
    id: 'drv-luis',
    name: 'Luis R.',
    initials: 'LR',
    avatarColor: '#0F766E',
    rating: 4.7,
    vehicle: 'Moto lineal',
    plate: 'M2K-915',
    etaMinutes: 5,
    distanceKm: 2.3,
    isOnline: true,
    ordersWithYou: 2,
    isFavorite: false,
    favoriteStatus: 'saved',
  },
  {
    id: 'drv-jorge',
    name: 'Jorge P.',
    initials: 'JP',
    avatarColor: '#7C3AED',
    rating: 5.0,
    vehicle: 'Moto lineal',
    plate: 'Z9P-310',
    etaMinutes: 2,
    distanceKm: 0.9,
    isOnline: true,
    ordersWithYou: 6,
    isFavorite: true,
    favoriteStatus: 'saved',
  },
  {
    id: 'drv-marco',
    name: 'Marco V.',
    initials: 'MV',
    avatarColor: '#B45309',
    rating: 4.8,
    vehicle: 'Moto lineal',
    plate: 'P4T-771',
    etaMinutes: 19,
    distanceKm: 8.2, // Más de 7 km: no aparece en ofertas al cliente
    isOnline: false,
    ordersWithYou: 3,
    isFavorite: true,
    favoriteStatus: 'saved',
  },
];

export const INITIAL_CLIENT_HISTORY: ClientHistoryOrder[] = [
  {
    id: 'ord-hist-1',
    pickup: 'Av. Larco 345, Miraflores',
    dropoff: 'Calle Berlín 120, San Isidro',
    date: 'Hoy, 2:15 p. m.',
    price: 10.0,
    status: 'Entregado',
    driverName: 'Carlos M.',
  },
  {
    id: 'ord-hist-2',
    pickup: 'Jr. de la Unión 420, Cercado',
    dropoff: 'Av. Brasil 1580, Pueblo Libre',
    date: 'Ayer, 6:40 p. m.',
    price: 9.5,
    status: 'Entregado',
    driverName: 'Jorge P.',
  },
  {
    id: 'ord-hist-3',
    pickup: 'Av. Benavides 1920, Surco',
    dropoff: 'Av. Pardo 610, Miraflores',
    date: '24 nov, 11:20 a. m.',
    price: 12.0,
    status: 'Entregado',
    driverName: 'Marco V.',
  },
];

export const INITIAL_DRIVER_ORDERS: AvailableDriverOrder[] = [
  {
    id: 'drv-ord-1',
    pickupDistrict: 'San Miguel',
    dropoffDistrict: 'Carabayllo',
    pickupAddress: 'Av. La Marina 2150, San Miguel',
    dropoffAddress: 'Av. Túpac Amaru 3410, Carabayllo',
    pickupDistanceKm: 1.5,
    deliveryDistanceKm: 6.5,
    price: 20.0,
    tags: ['Comida', 'Mochila térmica', 'Urgente'],
    description: '2 cajas de menú familiar calientes, entregar en portería.',
    senderPhone: '987112233',
    receiverPhone: '945667788',
    clientName: 'Ana T.',
    clientInitials: 'AT',
    clientAvatarColor: '#0F766E',
    clientRating: 4.9,
    clientOrders: 126,
  },
  {
    id: 'drv-ord-2',
    pickupDistrict: 'Pueblo Libre',
    dropoffDistrict: 'Magdalena',
    pickupAddress: 'Av. Sucre 780, Pueblo Libre',
    dropoffAddress: 'Jr. Bolognesi 410, Magdalena',
    pickupDistanceKm: 1.2,
    deliveryDistanceKm: 3.8,
    price: 9.0,
    tags: ['Paquete', 'Varios puntos'],
    description: 'Caja pequeña con accesorios de tienda, 2 paradas cercanas.',
    senderPhone: '991223344',
    receiverPhone: '962334455',
    clientName: 'Luis R.',
    clientInitials: 'LR',
    clientAvatarColor: '#1D4ED8',
    clientRating: 4.7,
    clientOrders: 58,
  },
  {
    id: 'drv-ord-3',
    pickupDistrict: 'Cercado',
    dropoffDistrict: 'Breña',
    pickupAddress: 'Av. Garcilaso 1140, Cercado',
    dropoffAddress: 'Jr. Loreto 540, Breña',
    pickupDistanceKm: 1.0,
    deliveryDistanceKm: 3.0,
    price: 7.0,
    tags: ['Documentos'],
    description: 'Sobre manila sellado con contratos firmados.',
    senderPhone: '988554433',
    receiverPhone: '933778899',
    clientName: 'Marta S.',
    clientInitials: 'MS',
    clientAvatarColor: '#7C3AED',
    clientRating: 5.0,
    clientOrders: 12,
  },
  {
    id: 'drv-ord-hidden',
    pickupDistrict: 'Miraflores',
    dropoffDistrict: 'Ate',
    pickupAddress: 'Av. Pardo 300, Miraflores',
    dropoffAddress: 'Av. Nicolás Ayllón 4200, Ate',
    pickupDistanceKm: 8.4, // Supera el radio máximo de 7 km: oculto al repartidor
    deliveryDistanceKm: 9.6,
    price: 22.0,
    tags: ['Paquete'],
    description: 'Pedido fuera de radio de búsqueda (más de 7 km).',
    senderPhone: '911223344',
    receiverPhone: '922334455',
    clientName: 'Ana T.',
    clientInitials: 'AT',
    clientAvatarColor: '#0F766E',
    clientRating: 4.9,
    clientOrders: 126,
  },
];

export const INITIAL_WEEKLY_EARNINGS: WeeklyBarPoint[] = [
  { day: 'Lun', amount: 42 },
  { day: 'Mar', amount: 58 },
  { day: 'Mié', amount: 36 },
  { day: 'Jue', amount: 74 },
  { day: 'Vie', amount: 65 },
  { day: 'Sáb', amount: 88 },
  { day: 'Hoy', amount: 54 },
];

export const INITIAL_FAVORITE_REQUESTS: FavoriteRequestItem[] = [
  {
    id: 'fav-req-1',
    clientName: 'Ana T.',
    clientInitials: 'AT',
    driverId: 'drv-luis',
    driverName: 'Luis R.',
    message: 'Ana quiere guardarte en favoritos. Podrá pedirte pedidos directos',
    status: 'pending',
  },
];

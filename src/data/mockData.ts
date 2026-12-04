import { LatLng } from '../utils/directions';

export type ServiceType = 'Moto' | 'Paquete' | 'Compras';

export type OrderStatusStep =
  | 'Repartidor en camino al recojo'
  | 'Repartidor en el punto de recojo'
  | 'En camino a la entrega'
  | 'Entregado';

export const ORDER_STATUS_STEPS: readonly OrderStatusStep[] = [
  'Repartidor en camino al recojo',
  'Repartidor en el punto de recojo',
  'En camino a la entrega',
  'Entregado',
];

// Punto de entrega (con teléfono obligatorio de quien recibe)
export interface DeliveryStop {
  id: string;
  address: string;
  coordinate: LatLng;
  phone: string;
}

// Minutos extra que se suman siempre al tiempo estimado de la ruta
export const DELIVERY_EXTRA_MINUTES = 5;

export type FavoriteStatus = 'saved' | 'pending';

export interface DriverProfileData {
  id: string;
  name: string;
  initials: string;
  avatarColor: string;
  rating: number;
  vehicle: string;
  vehicleModel: string;
  plate: string;
  etaMinutes: number;
  distanceKm: number;
  coordinate: LatLng;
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
  pickupCoordinate: LatLng;
  dropoffCoordinate: LatLng;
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
  // Si el pedido tiene varias entregas, aquí van todas en orden.
  // Si no existe, se usa dropoffAddress / dropoffCoordinate / receiverPhone.
  stops?: DeliveryStop[];
  // Momento en que llegó la solicitud (para mostrar "hace X min")
  receivedAt?: number;
}

export function getOrderStops(order: AvailableDriverOrder): DeliveryStop[] {
  if (order.stops && order.stops.length > 0) return order.stops;
  return [
    {
      id: `${order.id}-stop-1`,
      address: order.dropoffAddress,
      coordinate: order.dropoffCoordinate,
      phone: order.receiverPhone,
    },
  ];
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
  pickupCoordinate: { latitude: -12.1292, longitude: -77.0285 },
  dropoffCoordinate: { latitude: -12.0941, longitude: -77.0367 },
  distanceKm: 6.0,
  initialOffer: 10.0,
} as const;

export const DRIVER_DEFAULT_COORDINATE: LatLng = {
  latitude: -12.0842,
  longitude: -77.0785,
};

export const INITIAL_DRIVERS: DriverProfileData[] = [
  {
    id: 'drv-carlos',
    name: 'Carlos M.',
    initials: 'CM',
    avatarColor: '#1D4ED8',
    rating: 4.9,
    vehicle: 'Moto lineal',
    vehicleModel: 'Honda CB 125F',
    plate: 'ABC-482',
    etaMinutes: 3,
    distanceKm: 1.4,
    coordinate: { latitude: -12.1184, longitude: -77.0312 },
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
    vehicleModel: 'Yamaha FZ 150',
    plate: 'M2K-915',
    etaMinutes: 5,
    distanceKm: 2.3,
    coordinate: { latitude: -12.1095, longitude: -77.0398 },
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
    vehicleModel: 'Bajaj Pulsar NS200',
    plate: 'Z9P-310',
    etaMinutes: 2,
    distanceKm: 0.9,
    coordinate: { latitude: -12.1245, longitude: -77.0241 },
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
    vehicleModel: 'Suzuki GN 125',
    plate: 'P4T-771',
    etaMinutes: 19,
    distanceKm: 8.2, // Más de 7 km: no aparece en ofertas al cliente
    coordinate: { latitude: -12.055, longitude: -76.968 },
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
    pickupCoordinate: { latitude: -12.0776, longitude: -77.0928 },
    dropoffCoordinate: { latitude: -11.9885, longitude: -77.0582 },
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
    pickupCoordinate: { latitude: -12.0762, longitude: -77.0631 },
    dropoffCoordinate: { latitude: -12.0914, longitude: -77.0706 },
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
    stops: [
      {
        id: 'drv-ord-2-stop-1',
        address: 'Av. Brasil 1850, Jesús María',
        coordinate: { latitude: -12.0745, longitude: -77.0531 },
        phone: '962334455',
      },
      {
        id: 'drv-ord-2-stop-2',
        address: 'Jr. Bolognesi 410, Magdalena',
        coordinate: { latitude: -12.0914, longitude: -77.0706 },
        phone: '962334455',
      },
    ],
  },
  {
    id: 'drv-ord-3',
    pickupDistrict: 'Cercado',
    dropoffDistrict: 'Breña',
    pickupAddress: 'Av. Garcilaso 1140, Cercado',
    dropoffAddress: 'Jr. Loreto 540, Breña',
    pickupCoordinate: { latitude: -12.0548, longitude: -77.0372 },
    dropoffCoordinate: { latitude: -12.0596, longitude: -77.0512 },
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
    pickupCoordinate: { latitude: -12.119, longitude: -77.029 },
    dropoffCoordinate: { latitude: -12.0442, longitude: -76.9296 },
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

// Solicitudes de ejemplo que van "llegando" cada vez que el repartidor refresca.
// Con backend real, esto se reemplaza por la consulta al servidor.
export const INCOMING_REQUEST_POOL: AvailableDriverOrder[] = [
  {
    id: 'pool-1',
    pickupDistrict: 'Jesús María',
    dropoffDistrict: 'Lince',
    pickupAddress: 'Av. Arenales 1450, Jesús María',
    dropoffAddress: 'Av. Petit Thouars 2380, Lince',
    pickupCoordinate: { latitude: -12.0795, longitude: -77.0498 },
    dropoffCoordinate: { latitude: -12.0868, longitude: -77.0345 },
    pickupDistanceKm: 2.1,
    deliveryDistanceKm: 3.4,
    price: 8.0,
    tags: ['Entregas'],
    description: 'Una bolsita con medicinas.',
    senderPhone: '977102030',
    receiverPhone: '955203040',
    clientName: 'Shaili P.',
    clientInitials: 'SP',
    clientAvatarColor: '#BE185D',
    clientRating: 4.8,
    clientOrders: 345,
  },
  {
    id: 'pool-2',
    pickupDistrict: 'Magdalena',
    dropoffDistrict: 'San Miguel',
    pickupAddress: 'Av. Brasil 3120, Magdalena',
    dropoffAddress: 'Av. La Mar 1890, San Miguel',
    pickupCoordinate: { latitude: -12.0883, longitude: -77.0712 },
    dropoffCoordinate: { latitude: -12.0775, longitude: -77.0884 },
    pickupDistanceKm: 3.0,
    deliveryDistanceKm: 2.8,
    price: 7.5,
    tags: ['Paquete'],
    description: 'Un paquetito pequeño.',
    senderPhone: '966301122',
    receiverPhone: '944556677',
    clientName: 'Cynthia R.',
    clientInitials: 'CR',
    clientAvatarColor: '#EA580C',
    clientRating: 4.2,
    clientOrders: 17,
  },
  {
    id: 'pool-3',
    pickupDistrict: 'Breña',
    dropoffDistrict: 'Cercado',
    pickupAddress: 'Av. Brasil 800, Breña',
    dropoffAddress: 'Jr. Cusco 330, Cercado de Lima',
    pickupCoordinate: { latitude: -12.0672, longitude: -77.0498 },
    dropoffCoordinate: { latitude: -12.0508, longitude: -77.0364 },
    pickupDistanceKm: 1.6,
    deliveryDistanceKm: 4.2,
    price: 10.0,
    tags: ['Comida', 'Mochila térmica'],
    description: 'Dos almuerzos en bolsa térmica.',
    senderPhone: '988112299',
    receiverPhone: '933221100',
    clientName: 'Marcos T.',
    clientInitials: 'MT',
    clientAvatarColor: '#0F766E',
    clientRating: 4.9,
    clientOrders: 92,
  },
];

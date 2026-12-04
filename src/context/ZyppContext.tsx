import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  AvailableDriverOrder,
  ClientHistoryOrder,
  DEFAULT_ROUTE,
  DELIVERY_EXTRA_MINUTES,
  DeliveryStop,
  getOrderStops,
  INCOMING_REQUEST_POOL,
  DRIVER_DEFAULT_COORDINATE,
  DriverProfileData,
  FavoriteRequestItem,
  INITIAL_CLIENT_HISTORY,
  INITIAL_DRIVER_ORDERS,
  INITIAL_DRIVERS,
  INITIAL_FAVORITE_REQUESTS,
  INITIAL_WEEKLY_EARNINGS,
  ORDER_STATUS_STEPS,
  ServiceType,
  WeeklyBarPoint,
} from '../data/mockData';
import { UserRole } from '../navigation/types';
import { LatLng, estimateMinutesFromKm } from '../utils/directions';
import {
  DRIVER_COMMISSION_RATE,
  MAX_SEARCH_RADIUS_KM,
  URGENT_SURCHARGE,
  roundCurrency,
} from '../utils/pricing';
import {
  ChatMessage,
  buildSimulatedReply,
  formatMessageTime,
} from '../services/chatService';

export interface ActiveClientOrder {
  id: string;
  service: ServiceType;
  pickup: string;
  dropoff: string;
  pickupCoordinate: LatLng;
  dropoffCoordinate: LatLng;
  // Todas las entregas (1 o varias), cada una con su teléfono
  stops: DeliveryStop[];
  distanceKm: number;
  routeMinutes: number;
  offerPrice: number;
  senderPhone: string;
  receiverPhone: string;
  description: string;
  multiStop: boolean;
  thermalBag: boolean;
  urgent: boolean;
  driver: DriverProfileData | null;
  statusIndex: number;
  rating: number | null;
  // Cronómetro de la entrega (se inicia cuando el repartidor pulsa "Iniciar entrega")
  deliveryEndsAt: number | null;
  deliveryTotalMinutes: number | null;
}

export interface ActiveDriverDelivery {
  order: AvailableDriverOrder;
  agreedPrice: number;
  statusIndex: number;
  // false = el repartidor aceptó, pero el cliente aún no lo confirma:
  // en ese estado NO se muestran los teléfonos.
  clientAccepted: boolean;
  completedStops: number;
  deliveryEndsAt: number | null;
  deliveryTotalMinutes: number | null;
}

// Oferta que el repartidor envía al cliente y espera su respuesta (10 segundos)
export const PROPOSAL_SECONDS = 10;

export interface DriverProposal {
  order: AvailableDriverOrder;
  price: number;
  driver: DriverProfileData;
  expiresAt: number;
  status: 'waiting' | 'accepted' | 'expired';
}

export interface AppNotice {
  id: string;
  forRole: UserRole;
  title: string;
  message: string;
  dismissed: boolean;
}

export interface DriverActionResult {
  completed: boolean;
  wentOfflineDueToBalance: boolean;
}

export interface UserSession {
  name: string;
  phone: string;
  role: UserRole;
  vehicle: string;
}

interface ZyppContextValue {
  user: UserSession;
  setUser: React.Dispatch<React.SetStateAction<UserSession>>;
  switchUserRole: (role: UserRole) => void;

  // Estado Cliente
  draftService: ServiceType;
  setDraftService: (service: ServiceType) => void;
  draftRouteDistanceKm: number;
  setDraftRouteDistanceKm: (km: number) => void;
  draftOfferPrice: number;
  setDraftOfferPrice: (price: number) => void;
  draftUrgentApplied: boolean;
  activeClientOrder: ActiveClientOrder | null;
  startClientSearch: (details: {
    pickup: { address: string; coordinate: LatLng };
    stops: DeliveryStop[];
    routeMinutes: number;
    senderPhone: string;
    description: string;
    thermalBag: boolean;
    urgent: boolean;
    finalOffer: number;
    preselectedDriver?: DriverProfileData;
  }) => void;
  acceptDriverOffer: (driver: DriverProfileData, price: number) => void;
  updateClientOfferInOffers: (newPrice: number) => void;
  advanceClientOrderStatus: () => void;
  rateClientOrder: (stars: number) => void;
  saveDriverToFavorites: (driver: DriverProfileData) => void;
  toggleDriverNotify: (driverId: string) => void;
  drivers: DriverProfileData[];
  nearbyOfferDrivers: DriverProfileData[];
  clientHistory: ClientHistoryOrder[];

  // Estado Repartidor
  driverOnline: boolean;
  toggleDriverOnline: () => string | null;
  driverBalance: number;
  todayEarnings: number;
  weeklyEarnings: WeeklyBarPoint[];
  rechargeDriverBalance: (amount: number, method: string) => void;
  simulateZeroBalance: () => void;
  availableDriverOrders: AvailableDriverOrder[];
  activeDriverDelivery: ActiveDriverDelivery | null;
  acceptDriverOrder: (order: AvailableDriverOrder, price: number) => void;
  // Flujo del repartidor
  confirmClientAcceptedDriver: () => void;
  driverArrivedAtPickup: () => void;
  driverStartDelivery: (routeMinutes: number) => void;
  driverCompleteStop: () => DriverActionResult;
  favoriteRequests: FavoriteRequestItem[];
  respondFavoriteRequest: (requestId: string, accept: boolean) => void;
  // Trae solicitudes nuevas. Devuelve cuántas llegaron.
  refreshDriverOrders: () => number;
  ignoreDriverOrder: (orderId: string) => void;

  // Oferta del repartidor (espera la respuesta del cliente)
  driverProposal: DriverProposal | null;
  sendDriverProposal: (order: AvailableDriverOrder, price: number) => void;
  cancelDriverProposal: () => void;
  // El cliente acepta la oferta del repartidor
  clientAcceptDriverProposal: () => void;
  // Se llama cuando el repartidor ya salió de la pantalla de espera
  consumeDriverProposal: () => void;
  balanceOfflineWarning: string | null;
  clearBalanceOfflineWarning: () => void;

  // Notificaciones dentro de la app
  activeNotice: AppNotice | null;
  dismissNotice: (id: string) => void;

  // Chat
  chatMessagesByOrder: Record<string, ChatMessage[]>;
  sendChatMessage: (orderId: string, text: string) => void;
}

const ZyppContext = createContext<ZyppContextValue | undefined>(undefined);

export function ZyppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession>({
    name: 'Ana Torres',
    phone: '987654321',
    role: 'Cliente',
    vehicle: 'Moto lineal',
  });

  // Cliente
  const [draftService, setDraftService] = useState<ServiceType>('Moto');
  const [draftRouteDistanceKm, setDraftRouteDistanceKm] = useState<number>(
    DEFAULT_ROUTE.distanceKm
  );
  const [draftOfferPrice, setDraftOfferPrice] = useState<number>(
    DEFAULT_ROUTE.initialOffer
  );
  const [draftUrgentApplied, setDraftUrgentApplied] = useState(false);
  const [drivers, setDrivers] = useState<DriverProfileData[]>(INITIAL_DRIVERS);
  const [clientHistory, setClientHistory] = useState<ClientHistoryOrder[]>(
    INITIAL_CLIENT_HISTORY
  );
  const [activeClientOrder, setActiveClientOrder] =
    useState<ActiveClientOrder | null>(null);

  // Repartidor
  const [driverOnline, setDriverOnline] = useState(true);
  const [driverBalance, setDriverBalance] = useState(45.0);
  const [todayEarnings, setTodayEarnings] = useState(54.0);
  const [weeklyEarnings, setWeeklyEarnings] = useState<WeeklyBarPoint[]>(
    INITIAL_WEEKLY_EARNINGS
  );
  const [driverOrders, setDriverOrders] = useState<AvailableDriverOrder[]>(
    INITIAL_DRIVER_ORDERS
  );
  const [activeDriverDelivery, setActiveDriverDelivery] =
    useState<ActiveDriverDelivery | null>(null);
  const [favoriteRequests, setFavoriteRequests] = useState<
    FavoriteRequestItem[]
  >(INITIAL_FAVORITE_REQUESTS);
  const [balanceOfflineWarning, setBalanceOfflineWarning] = useState<
    string | null
  >(null);
  const [chatMessagesByOrder, setChatMessagesByOrder] = useState<
    Record<string, ChatMessage[]>
  >({});

  // Solicitudes creadas por clientes que aún no "llegan" al repartidor (hasta que refresque)
  const driverOrdersRef = useRef<AvailableDriverOrder[]>([]);
  const incomingQueueRef = useRef<AvailableDriverOrder[]>([]);
  const idCounterRef = useRef(0);
  const poolIndexRef = useRef(0);
  const [notices, setNotices] = useState<AppNotice[]>([]);

  const pushNotice = (forRole: UserRole, title: string, message: string) => {
    setNotices((prev) => [
      ...prev,
      {
        id: `notice-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        forRole,
        title,
        message,
        dismissed: false,
      },
    ]);
  };

  const activeNotice =
    [...notices].reverse().find((n) => n.forRole === user.role && !n.dismissed) ??
    null;

  const dismissNotice = (id: string) => {
    setNotices((prev) => prev.map((n) => (n.id === id ? { ...n, dismissed: true } : n)));
  };

  const switchUserRole = (role: UserRole) => {
    setUser((prev) => ({ ...prev, role }));
  };

  const nearbyOfferDrivers = drivers.filter(
    (d) => d.isOnline && d.distanceKm <= MAX_SEARCH_RADIUS_KM
  );

  const startClientSearch: ZyppContextValue['startClientSearch'] = ({
    pickup,
    stops,
    routeMinutes,
    senderPhone,
    description,
    thermalBag,
    urgent,
    finalOffer,
    preselectedDriver,
  }) => {
    const lastStop = stops[stops.length - 1];
    const districtOf = (addr: string) => {
      const parts = addr.split(',').map((x) => x.trim()).filter(Boolean);
      return parts.length > 1 ? parts[1] : parts[0] ?? '';
    };
    const orderId = `ord-${Date.now()}`;
    const tags: string[] = [draftService === 'Compras' ? 'Compras' : draftService === 'Moto' ? 'Entregas' : 'Paquete'];
    if (stops.length > 1) tags.push('Varios puntos');
    if (thermalBag) tags.push('Mochila térmica');
    if (urgent) tags.push('Urgente');
    incomingQueueRef.current = [
      ...incomingQueueRef.current.filter((o) => o.id !== orderId),
      {
        id: orderId,
        pickupDistrict: districtOf(pickup.address),
        dropoffDistrict: districtOf(lastStop.address),
        pickupAddress: pickup.address,
        dropoffAddress: lastStop.address,
        pickupCoordinate: pickup.coordinate,
        dropoffCoordinate: lastStop.coordinate,
        pickupDistanceKm: 1.2,
        deliveryDistanceKm: draftRouteDistanceKm,
        price: finalOffer,
        tags,
        description,
        senderPhone,
        receiverPhone: lastStop.phone,
        clientName: user.name,
        clientInitials: user.name.split(' ').slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join(''),
        clientAvatarColor: '#0F766E',
        clientRating: 4.9,
        clientOrders: 126,
        stops: stops.length > 1 ? stops : undefined,
        receivedAt: Date.now(),
      },
    ];
    setDraftUrgentApplied(urgent);
    setDraftOfferPrice(finalOffer);
    setActiveClientOrder({
      id: orderId,
      service: draftService,
      pickup: pickup.address,
      dropoff:
        stops.length > 1
          ? `${stops.length} entregas · ${lastStop.address}`
          : lastStop.address,
      pickupCoordinate: pickup.coordinate,
      dropoffCoordinate: lastStop.coordinate,
      stops,
      distanceKm: draftRouteDistanceKm,
      routeMinutes,
      offerPrice: finalOffer,
      senderPhone,
      receiverPhone: lastStop.phone,
      description,
      multiStop: stops.length > 1,
      thermalBag,
      urgent,
      driver: preselectedDriver ?? null,
      statusIndex: 0,
      rating: null,
      deliveryEndsAt: null,
      deliveryTotalMinutes: null,
    });
  };

  const acceptDriverOffer = (driver: DriverProfileData, price: number) => {
    setActiveClientOrder((prev) => {
      if (!prev) {
        return {
          id: `ord-${Date.now()}`,
          service: draftService,
          pickup: DEFAULT_ROUTE.pickup,
          dropoff: DEFAULT_ROUTE.dropoff,
          pickupCoordinate: DEFAULT_ROUTE.pickupCoordinate,
          dropoffCoordinate: DEFAULT_ROUTE.dropoffCoordinate,
          stops: [
            {
              id: 'stop-default-1',
              address: DEFAULT_ROUTE.dropoff,
              coordinate: DEFAULT_ROUTE.dropoffCoordinate,
              phone: '999888777',
            },
          ],
          distanceKm: draftRouteDistanceKm,
          routeMinutes: estimateMinutesFromKm(draftRouteDistanceKm),
          offerPrice: price,
          senderPhone: user.phone,
          receiverPhone: '999888777',
          description: 'Envío rápido ZYPP',
          multiStop: false,
          thermalBag: false,
          urgent: false,
          driver,
          statusIndex: 0,
          rating: null,
          deliveryEndsAt: null,
          deliveryTotalMinutes: null,
        };
      }
      return {
        ...prev,
        driver,
        offerPrice: price,
        statusIndex: 0,
      };
    });
  };

  const updateClientOfferInOffers = (newPrice: number) => {
    setDraftOfferPrice(newPrice);
    setActiveClientOrder((prev) =>
      prev ? { ...prev, offerPrice: newPrice } : prev
    );
  };

  const advanceClientOrderStatus = () => {
    setActiveClientOrder((prev) => {
      if (!prev) return prev;
      const nextIndex = Math.min(
        prev.statusIndex + 1,
        ORDER_STATUS_STEPS.length - 1
      );

      if (
        nextIndex === ORDER_STATUS_STEPS.length - 1 &&
        prev.statusIndex !== nextIndex
      ) {
        setClientHistory((history) => [
          {
            id: prev.id,
            pickup: prev.pickup,
            dropoff: prev.dropoff,
            date: 'Justo ahora',
            price: prev.offerPrice,
            status: 'Entregado',
            driverName: prev.driver?.name ?? 'Carlos M.',
          },
          ...history,
        ]);
      }

      return { ...prev, statusIndex: nextIndex };
    });
  };

  const rateClientOrder = (stars: number) => {
    setActiveClientOrder((prev) => (prev ? { ...prev, rating: stars } : prev));
  };

  const saveDriverToFavorites = (driver: DriverProfileData) => {
    setDrivers((prev) =>
      prev.map((d) =>
        d.id === driver.id
          ? {
              ...d,
              isFavorite: true,
              favoriteStatus: 'pending',
            }
          : d
      )
    );

    setFavoriteRequests((prev) => {
      const exists = prev.some(
        (req) => req.driverId === driver.id && req.status === 'pending'
      );
      if (exists) return prev;

      const firstName = user.name.split(' ')[0] || 'Ana';
      const initials = user.name
        .split(' ')
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? '')
        .join('');

      return [
        {
          id: `fav-req-${Date.now()}`,
          clientName: user.name,
          clientInitials: initials || 'AT',
          driverId: driver.id,
          driverName: driver.name,
          message: `${firstName} quiere guardarte en favoritos. Podrá pedirte pedidos directos`,
          status: 'pending',
        },
        ...prev,
      ];
    });
  };

  const toggleDriverNotify = (driverId: string) => {
    setDrivers((prev) =>
      prev.map((d) =>
        d.id === driverId ? { ...d, notifyWhenOnline: !d.notifyWhenOnline } : d
      )
    );
  };

  // Repartidor
  const availableDriverOrders = driverOnline
    ? driverOrders.filter((o) => o.pickupDistanceKm <= MAX_SEARCH_RADIUS_KM)
    : [];

  const toggleDriverOnline = (): string | null => {
    if (!driverOnline && driverBalance <= 0) {
      return 'Tu saldo es S/ 0.00. Recarga tu saldo para pasar a En línea.';
    }
    setDriverOnline((prev) => !prev);
    setBalanceOfflineWarning(null);
    return null;
  };

  const rechargeDriverBalance = (amount: number, _method: string) => {
    setDriverBalance((prev) => roundCurrency(prev + amount));
    setBalanceOfflineWarning(null);
  };

  const simulateZeroBalance = () => {
    setDriverBalance(0);
    setDriverOnline(false);
    setBalanceOfflineWarning(
      'Tu saldo llegó a S/ 0.00. Pasaste automáticamente a Fuera de línea. Recarga saldo para volver a recibir pedidos.'
    );
  };

  const acceptDriverOrder = (order: AvailableDriverOrder, price: number) => {
    setActiveClientOrder((prev) =>
      prev ? { ...prev, id: order.id } : prev
    );
    setActiveDriverDelivery({
      order,
      agreedPrice: price,
      statusIndex: 0,
      clientAccepted: false,
      completedStops: 0,
      deliveryEndsAt: null,
      deliveryTotalMinutes: null,
    });
  };

  const sendChatMessage: ZyppContextValue['sendChatMessage'] = (
    orderId,
    text
  ) => {
    const cleanText = text.trim();
    if (!cleanText) return;

    const senderRole = user.role;
    const outgoing: ChatMessage = {
      id: `chat-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      orderId,
      senderRole,
      text: cleanText,
      timeLabel: formatMessageTime(),
      createdAt: Date.now(),
    };

    setChatMessagesByOrder((prev) => ({
      ...prev,
      [orderId]: [...(prev[orderId] ?? []), outgoing],
    }));

    const responderRole: UserRole =
      senderRole === 'Cliente' ? 'Repartidor' : 'Cliente';

    setTimeout(() => {
      const reply: ChatMessage = {
        id: `chat-reply-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        orderId,
        senderRole: responderRole,
        text: buildSimulatedReply(cleanText, responderRole),
        timeLabel: formatMessageTime(),
        createdAt: Date.now(),
      };
      setChatMessagesByOrder((prev) => ({
        ...prev,
        [orderId]: [...(prev[orderId] ?? []), reply],
      }));
    }, 700);
  };

  // El cliente aceptó al repartidor: desde aquí se muestran los teléfonos.
  // (Con backend real, esto lo dispara la aceptación del cliente.)
  const confirmClientAcceptedDriver = () => {
    setActiveDriverDelivery((prev) =>
      prev ? { ...prev, clientAccepted: true } : prev
    );
    pushNotice(
      'Repartidor',
      'El cliente te aceptó',
      'Ya puedes ver los teléfonos y abrir los puntos A y B en Maps o Waze.'
    );
  };

  const driverArrivedAtPickup = () => {
    if (!activeDriverDelivery || activeDriverDelivery.statusIndex !== 0) return;
    setActiveDriverDelivery((prev) => (prev ? { ...prev, statusIndex: 1 } : prev));
    setActiveClientOrder((prev) => (prev ? { ...prev, statusIndex: 1 } : prev));
    const driverName = activeClientOrder?.driver?.name ?? 'Tu repartidor';
    pushNotice(
      'Cliente',
      '¡Tu repartidor llegó!',
      `${driverName} ya se encuentra en el punto de recojo.`
    );
  };

  const driverStartDelivery = (routeMinutes: number) => {
    if (!activeDriverDelivery || activeDriverDelivery.statusIndex !== 1) return;
    // Tiempo de la ruta + 5 minutos siempre
    const totalMinutes = Math.max(1, Math.round(routeMinutes)) + DELIVERY_EXTRA_MINUTES;
    const endsAt = Date.now() + totalMinutes * 60 * 1000;

    setActiveDriverDelivery((prev) =>
      prev
        ? {
            ...prev,
            statusIndex: 2,
            deliveryEndsAt: endsAt,
            deliveryTotalMinutes: totalMinutes,
          }
        : prev
    );
    setActiveClientOrder((prev) =>
      prev
        ? {
            ...prev,
            statusIndex: 2,
            deliveryEndsAt: endsAt,
            deliveryTotalMinutes: totalMinutes,
          }
        : prev
    );
    pushNotice(
      'Cliente',
      'Tu pedido va en camino',
      `Tiempo estimado de entrega: ${totalMinutes} min.`
    );
  };

  // Marca una entrega como hecha. Cuando se entregan todas, finaliza la orden.
  const driverCompleteStop = (): DriverActionResult => {
    if (!activeDriverDelivery || activeDriverDelivery.statusIndex !== 2) {
      return { completed: false, wentOfflineDueToBalance: false };
    }

    const totalStops = getOrderStops(activeDriverDelivery.order).length;
    const nextCompleted = activeDriverDelivery.completedStops + 1;

    if (nextCompleted < totalStops) {
      setActiveDriverDelivery((prev) =>
        prev ? { ...prev, completedStops: nextCompleted } : prev
      );
      return { completed: false, wentOfflineDueToBalance: false };
    }

    // Última entrega -> orden finalizada
    const lastIndex = ORDER_STATUS_STEPS.length - 1;
    const earned = activeDriverDelivery.agreedPrice;
    const commission = roundCurrency(earned * DRIVER_COMMISSION_RATE);
    const nextBalance = Math.max(0, roundCurrency(driverBalance - commission));

    setActiveDriverDelivery((prev) =>
      prev ? { ...prev, statusIndex: lastIndex, completedStops: nextCompleted } : prev
    );

    setActiveClientOrder((prev) => {
      if (!prev || prev.statusIndex === lastIndex) return prev;
      setClientHistory((history) => [
        {
          id: prev.id,
          pickup: prev.pickup,
          dropoff: prev.dropoff,
          date: 'Justo ahora',
          price: prev.offerPrice,
          status: 'Entregado',
          driverName: prev.driver?.name ?? 'Carlos M.',
        },
        ...history,
      ]);
      return { ...prev, statusIndex: lastIndex };
    });
    pushNotice('Cliente', 'Pedido entregado', 'Tu pedido fue entregado. ¡Califica a tu repartidor!');

    setTodayEarnings((prev) => roundCurrency(prev + earned));
    setWeeklyEarnings((prev) =>
      prev.map((item) =>
        item.day === 'Hoy'
          ? { ...item, amount: roundCurrency(item.amount + earned) }
          : item
      )
    );
    setDriverBalance(nextBalance);
    setDriverOrders((prev) =>
      prev.filter((o) => o.id !== activeDriverDelivery.order.id)
    );

    if (nextBalance <= 0) {
      setDriverOnline(false);
      setBalanceOfflineWarning(
        'Tu saldo llegó a S/ 0.00 por la comisión del 10%. Pasaste a Fuera de línea.'
      );
      return { completed: true, wentOfflineDueToBalance: true };
    }

    return { completed: true, wentOfflineDueToBalance: false };
  };

  const refreshDriverOrders = (): number => {
    if (!driverOnline) return 0;
    let incoming: AvailableDriverOrder[] = [];
    if (incomingQueueRef.current.length > 0) {
      incoming = incomingQueueRef.current;
      incomingQueueRef.current = [];
    } else {
      // Demo: llega una solicitud de ejemplo por cada refresco
      const base =
        INCOMING_REQUEST_POOL[poolIndexRef.current % INCOMING_REQUEST_POOL.length];
      poolIndexRef.current += 1;
      idCounterRef.current += 1;
      incoming = [
        {
          ...base,
          id: `${base.id}-${Date.now()}-${idCounterRef.current}`,
          receivedAt: Date.now(),
        },
      ];
    }
    // Evita ids repetidos (error "two children with the same key")
    const existingIds = new Set(driverOrdersRef.current.map((o) => o.id));
    const fresh = incoming.filter((o) => !existingIds.has(o.id));
    driverOrdersRef.current = [...fresh, ...driverOrdersRef.current];
    setDriverOrders(driverOrdersRef.current);
    return fresh.length;
  };

  useEffect(() => {
    driverOrdersRef.current = driverOrders;
  }, [driverOrders]);

  const [driverProposal, setDriverProposal] = useState<DriverProposal | null>(null);

  // Si el cliente no responde en 10 s, la solicitud queda inactiva
  useEffect(() => {
    if (!driverProposal || driverProposal.status !== 'waiting') return;
    const ms = Math.max(0, driverProposal.expiresAt - Date.now());
    const t = setTimeout(() => {
      setDriverProposal((prev) =>
        prev && prev.status === 'waiting' ? { ...prev, status: 'expired' } : prev
      );
      pushNotice(
        'Repartidor',
        'Solicitud inactiva',
        'El cliente no respondió a tiempo. Intenta con otra solicitud.'
      );
    }, ms);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [driverProposal?.expiresAt, driverProposal?.status]);

  const sendDriverProposal = (order: AvailableDriverOrder, price: number) => {
    // Nunca menos de lo que ofreció el cliente
    const safePrice = Math.max(order.price, roundCurrency(price));
    setDriverProposal({
      order,
      price: safePrice,
      driver: {
        id: 'drv-self',
        name: user.name,
        initials: user.name
          .split(' ')
          .slice(0, 2)
          .map((w) => w[0]?.toUpperCase() ?? '')
          .join(''),
        avatarColor: '#0F766E',
        rating: 4.9,
        vehicle: user.vehicle,
        vehicleModel: 'Honda CB 125F',
        plate: 'ABC-482',
        etaMinutes: Math.max(1, Math.round((order.pickupDistanceKm / 22) * 60)),
        distanceKm: order.pickupDistanceKm,
        coordinate: DRIVER_DEFAULT_COORDINATE,
        isOnline: true,
        ordersWithYou: 0,
        isFavorite: false,
        favoriteStatus: 'saved',
      },
      expiresAt: Date.now() + PROPOSAL_SECONDS * 1000,
      status: 'waiting',
    });
  };

  const cancelDriverProposal = () => setDriverProposal(null);
  const consumeDriverProposal = () => setDriverProposal(null);

  const clientAcceptDriverProposal = () => {
    if (!driverProposal || driverProposal.status !== 'waiting') return;
    const { order, price, driver } = driverProposal;
    setActiveClientOrder((prev) =>
      prev ? { ...prev, id: order.id, driver, offerPrice: price } : prev
    );
    setActiveDriverDelivery({
      order,
      agreedPrice: price,
      statusIndex: 0,
      clientAccepted: true,
      completedStops: 0,
      deliveryEndsAt: null,
      deliveryTotalMinutes: null,
    });
    setDriverProposal({ ...driverProposal, status: 'accepted' });
    pushNotice(
      'Repartidor',
      'El cliente te aceptó',
      'Ya puedes ver los teléfonos y abrir los puntos A y B en Maps o Waze.'
    );
  };

  const ignoreDriverOrder = (orderId: string) => {
    setDriverOrders((prev) => prev.filter((o) => o.id !== orderId));
  };

  const respondFavoriteRequest = (requestId: string, accept: boolean) => {
    const target = favoriteRequests.find((r) => r.id === requestId);
    setFavoriteRequests((prev) =>
      prev.map((req) =>
        req.id === requestId
          ? { ...req, status: accept ? 'accepted' : 'rejected' }
          : req
      )
    );

    if (target) {
      setDrivers((prev) =>
        prev.map((d) => {
          if (d.id !== target.driverId) return d;
          if (accept) {
            return { ...d, isFavorite: true, favoriteStatus: 'saved' };
          }
          return { ...d, isFavorite: false, favoriteStatus: 'saved' };
        })
      );
    }
  };

  const clearBalanceOfflineWarning = () => setBalanceOfflineWarning(null);

  return (
    <ZyppContext.Provider
      value={{
        user,
        setUser,
        switchUserRole,
        draftService,
        setDraftService,
        draftRouteDistanceKm,
        setDraftRouteDistanceKm,
        draftOfferPrice,
        setDraftOfferPrice: (price) => {
          setDraftOfferPrice(price);
          if (!draftUrgentApplied && price >= DEFAULT_ROUTE.initialOffer + URGENT_SURCHARGE) {
            // solo actualiza el borrador
          }
        },
        draftUrgentApplied,
        activeClientOrder,
        startClientSearch,
        acceptDriverOffer,
        updateClientOfferInOffers,
        advanceClientOrderStatus,
        rateClientOrder,
        saveDriverToFavorites,
        toggleDriverNotify,
        drivers,
        nearbyOfferDrivers,
        clientHistory,
        driverOnline,
        toggleDriverOnline,
        driverBalance,
        todayEarnings,
        weeklyEarnings,
        rechargeDriverBalance,
        simulateZeroBalance,
        availableDriverOrders,
        activeDriverDelivery,
        acceptDriverOrder,
        confirmClientAcceptedDriver,
        driverArrivedAtPickup,
        driverStartDelivery,
        driverCompleteStop,
        activeNotice,
        dismissNotice,
        favoriteRequests,
        respondFavoriteRequest,
        refreshDriverOrders,
        ignoreDriverOrder,
        driverProposal,
        sendDriverProposal,
        cancelDriverProposal,
        clientAcceptDriverProposal,
        consumeDriverProposal,
        balanceOfflineWarning,
        clearBalanceOfflineWarning,
        chatMessagesByOrder,
        sendChatMessage,
      }}
    >
      {children}
    </ZyppContext.Provider>
  );
}

export function useZypp() {
  const ctx = useContext(ZyppContext);
  if (!ctx) {
    throw new Error('useZypp debe usarse dentro de ZyppProvider');
  }
  return ctx;
}

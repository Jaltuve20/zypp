import React, { createContext, useContext, useState } from 'react';
import {
  AvailableDriverOrder,
  ClientHistoryOrder,
  DEFAULT_ROUTE,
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
import { LatLng } from '../utils/directions';
import {
  DRIVER_COMMISSION_RATE,
  MAX_SEARCH_RADIUS_KM,
  URGENT_SURCHARGE,
  roundCurrency,
} from '../utils/pricing';

export interface ActiveClientOrder {
  id: string;
  service: ServiceType;
  pickup: string;
  dropoff: string;
  pickupCoordinate: LatLng;
  dropoffCoordinate: LatLng;
  distanceKm: number;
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
}

export interface ActiveDriverDelivery {
  order: AvailableDriverOrder;
  agreedPrice: number;
  statusIndex: number;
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
    senderPhone: string;
    receiverPhone: string;
    description: string;
    multiStop: boolean;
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
  advanceDriverDeliveryStatus: () => {
    completed: boolean;
    wentOfflineDueToBalance: boolean;
  };
  favoriteRequests: FavoriteRequestItem[];
  respondFavoriteRequest: (requestId: string, accept: boolean) => void;
  balanceOfflineWarning: string | null;
  clearBalanceOfflineWarning: () => void;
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

  const switchUserRole = (role: UserRole) => {
    setUser((prev) => ({ ...prev, role }));
  };

  const nearbyOfferDrivers = drivers.filter(
    (d) => d.isOnline && d.distanceKm <= MAX_SEARCH_RADIUS_KM
  );

  const startClientSearch: ZyppContextValue['startClientSearch'] = ({
    senderPhone,
    receiverPhone,
    description,
    multiStop,
    thermalBag,
    urgent,
    finalOffer,
    preselectedDriver,
  }) => {
    setDraftUrgentApplied(urgent);
    setDraftOfferPrice(finalOffer);
    setActiveClientOrder({
      id: `ord-${Date.now()}`,
      service: draftService,
      pickup: DEFAULT_ROUTE.pickup,
      dropoff: DEFAULT_ROUTE.dropoff,
      pickupCoordinate: DEFAULT_ROUTE.pickupCoordinate,
      dropoffCoordinate: DEFAULT_ROUTE.dropoffCoordinate,
      distanceKm: draftRouteDistanceKm,
      offerPrice: finalOffer,
      senderPhone,
      receiverPhone,
      description,
      multiStop,
      thermalBag,
      urgent,
      driver: preselectedDriver ?? null,
      statusIndex: 0,
      rating: null,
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
          distanceKm: draftRouteDistanceKm,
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
    setActiveDriverDelivery({
      order,
      agreedPrice: price,
      statusIndex: 0,
    });
  };

  const advanceDriverDeliveryStatus = () => {
    if (!activeDriverDelivery) {
      return { completed: false, wentOfflineDueToBalance: false };
    }

    const nextIndex = Math.min(
      activeDriverDelivery.statusIndex + 1,
      ORDER_STATUS_STEPS.length - 1
    );
    const isNowDelivered =
      nextIndex === ORDER_STATUS_STEPS.length - 1 &&
      activeDriverDelivery.statusIndex !== nextIndex;

    setActiveDriverDelivery((prev) =>
      prev ? { ...prev, statusIndex: nextIndex } : prev
    );

    if (isNowDelivered) {
      const earned = activeDriverDelivery.agreedPrice;
      const commission = roundCurrency(earned * DRIVER_COMMISSION_RATE);
      const nextBalance = Math.max(0, roundCurrency(driverBalance - commission));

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
    }

    return { completed: false, wentOfflineDueToBalance: false };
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
        advanceDriverDeliveryStatus,
        favoriteRequests,
        respondFavoriteRequest,
        balanceOfflineWarning,
        clearBalanceOfflineWarning,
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

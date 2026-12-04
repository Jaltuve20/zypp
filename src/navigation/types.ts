export type UserRole = 'Cliente' | 'Repartidor';
export type VehicleType = 'Moto lineal' | 'Carro';

export interface DriverDraftData {
  fullName: string;
  phone: string;
  email: string;
}

export type ClientTabParamList = {
  Inicio: undefined;
  Favoritos: undefined;
  Pedidos: undefined;
  Perfil: undefined;
};

export type DriverTabParamList = {
  Pedidos: undefined;
  Ganancias: undefined;
  Perfil: undefined;
};

export type NewOrderMode = 'delivery' | 'multi' | 'urgent';

export type RootStackParamList = {
  Login: undefined;
  Registro: undefined;
  VerificacionRepartidor: DriverDraftData | undefined;
  RevisionPendiente: undefined;
  ClientTabs: undefined;
  NuevoPedido: { mode?: NewOrderMode } | undefined;
  Ofertas: undefined;
  SeguimientoPedido: undefined;
  DriverTabs: undefined;
  DetallePedidoRepartidor: { orderId: string };
  EntregaRepartidor: undefined;
  ChatPedido: {
    orderId: string;
    counterpartName: string;
    counterpartInitials: string;
  };
};

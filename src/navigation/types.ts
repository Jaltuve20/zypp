export type UserRole = 'Cliente' | 'Repartidor';
export type VehicleType = 'Moto lineal' | 'Carro';

export interface DriverDraftData {
  fullName: string;
  phone: string;
  email: string;
}

export type RootStackParamList = {
  Login: undefined;
  Inicio: undefined;
  Registro: undefined;
  VerificacionRepartidor: DriverDraftData | undefined;
  RevisionPendiente: undefined;
};

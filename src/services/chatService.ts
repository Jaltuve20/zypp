import { UserRole } from '../navigation/types';

export interface ChatMessage {
  id: string;
  orderId: string;
  senderRole: UserRole;
  text: string;
  timeLabel: string;
  createdAt: number;
}

export const QUICK_REPLIES = [
  'Ya llegué',
  '¿Dónde estás?',
  'Voy en camino',
  'Gracias',
] as const;

export function formatMessageTime(date = new Date()): string {
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function buildSimulatedReply(
  incomingText: string,
  responderRole: UserRole
): string {
  const lower = incomingText.toLowerCase();

  if (responderRole === 'Repartidor') {
    if (lower.includes('dónde') || lower.includes('donde')) {
      return 'Estoy a unas cuadras, avanzando directo hacia el punto.';
    }
    if (lower.includes('llegué') || lower.includes('llegue')) {
      return 'Perfecto, ya me acerco a la puerta para recogerlo.';
    }
    if (lower.includes('gracias')) {
      return '¡Con gusto! Seguimos en camino con tu envío.';
    }
    return 'Recibido, voy atento a cualquier indicación por aquí.';
  }

  // Respuesta simulada cuando el cliente responde al repartidor
  if (lower.includes('llegué') || lower.includes('llegue')) {
    return '¡Genial! Ya bajamos a recibirte en la puerta.';
  }
  if (lower.includes('dónde') || lower.includes('donde')) {
    return 'Estamos en la dirección indicada, justo frente al portón.';
  }
  if (lower.includes('camino')) {
    return 'Excelente, muchas gracias. Te esperamos atentos.';
  }
  return '¡Gracias por avisar! Cualquier cosa nos escribes por aquí.';
}

/**
 * Adaptador preparado para conectar luego con Supabase Realtime:
 * Ejemplo futuro:
 *   const channel = supabase.channel(`order-chat:${orderId}`)
 *     .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `order_id=eq.${orderId}` }, handler)
 *     .subscribe();
 */
export interface ChatRealtimeAdapter {
  subscribeToOrderChat: (
    orderId: string,
    onMessage: (message: ChatMessage) => void
  ) => () => void;
  sendMessage: (
    orderId: string,
    senderRole: UserRole,
    text: string
  ) => Promise<void>;
}

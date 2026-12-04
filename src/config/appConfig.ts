// Ajustes globales de la app.
//
// DEMO_MODE = true  -> muestra botones de ayuda para probar el flujo sin backend
//                      (simular llegada, simular aceptación del cliente, avanzar estado).
// DEMO_MODE = false -> modo producción: el repartidor solo puede marcar
//                      "Ya me encuentro aquí" si realmente está cerca del recojo.
export const DEMO_MODE = true;

// Distancia máxima (en metros) al punto de recojo para poder marcar "Ya me encuentro aquí".
export const ARRIVAL_RADIUS_METERS = 150;

// Segundos que dura la búsqueda de repartidor antes de sugerir subir la tarifa.
export const OFFER_COUNTDOWN_SECONDS = 45;

// Velocidad promedio (km/h) para estimar minutos cuando Google no responde.
export const FALLBACK_SPEED_KMH = 22;

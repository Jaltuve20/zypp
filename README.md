# ZYPP — Demo de Inicio de Sesión (Expo + React Native + TypeScript)

Aplicación móvil multiplataforma (iOS, Android y Web) creada con **Expo** y **TypeScript**.  
Esta es una demo visual e interactiva sin servidor ni base de datos.

---

## Estructura del proyecto

```text
zypp/
├── App.tsx                     # Punto de entrada, fuentes y estado global de la demo
├── app.json                    # Configuración de Expo
├── eas.json                    # Perfil preview para generar APK de Android
├── src/
│   ├── theme/                  # Colores, tipografía, tamaños y sombras
│   ├── data/                   # Datos falsos de prueba (repartidores, clientes, pedidos)
│   ├── context/                # Estado compartido entre flujo Cliente y Repartidor
│   ├── components/             # Mapa SVG estático, tarjetas, inputs, botones y barra inferior
│   ├── navigation/             # Navegación Stack + Bottom Tabs (Cliente y Repartidor)
│   ├── screens/                # Pantallas de auth, client/ y driver/
│   └── utils/                  # Validaciones de formularios y reglas de precios/km
└── assets/                     # Íconos e imágenes de Expo
```

---

## Cómo ejecutar el proyecto en tu computadora

### 1. Abre la terminal en la carpeta del proyecto
En Windows, puedes abrir **Símbolo del sistema (CMD)** o **PowerShell** en la carpeta `zypp`.

> **Nota para PowerShell en Windows:** si al escribir `npm` o `npx` ves un error sobre *"la ejecución de scripts está deshabilitada"*, usa `npm.cmd` y `npx.cmd` en lugar de `npm` y `npx` (por ejemplo: `npx.cmd expo start`).

### 2. Instala las dependencias (solo si acabas de clonar el repositorio)
```bash
npm.cmd install
```

### 3. Inicia el servidor de Expo
```bash
npx.cmd expo start
```

---

## Cómo probar la app

### En tu celular con Expo Go
1. Descarga **Expo Go** en tu teléfono desde Google Play (Android) o App Store (iPhone).
2. Asegúrate de que tu computadora y tu celular estén conectados a la **misma red Wi-Fi**.
3. Ejecuta `npx.cmd expo start` en la terminal.
4. Escanea el **código QR** que aparece en la terminal:
   - **Android:** ábrelo desde la app Expo Go usando *"Scan QR code"*.
   - **iPhone:** escanéalo con la app **Cámara** normal y toca el aviso para abrir en Expo Go.

### En el navegador (modo Web)
1. Ejecuta:
   ```bash
   npx.cmd expo start --web
   ```
   (o presiona la tecla `w` cuando ya esté corriendo `npx.cmd expo start`).
2. Se abrirá automáticamente en tu navegador.
3. Para verlo en tamaño de celular (390 px), presiona `F12` en Chrome/Edge y activa el ícono de vista móvil (*Toggle device toolbar*).

---

## Cómo probar las validaciones de la demo

- **Celular inválido:** escribe menos de 9 dígitos o un número que no empiece con `9` → verás borde rojo y mensaje de error.
- **Contraseña inválida:** escribe menos de 6 caracteres → verás borde rojo y mensaje de error.
- **Ingreso correcto:** escribe un celular válido (ej. `987654321`) y contraseña de al menos 6 caracteres (ej. `123456`) → navegarás a la pantalla **Inicio**.
- **Google** y **¿Olvidaste tu contraseña?**: muestran el aviso *"Próximamente"*.
- **Crea tu cuenta**: abre la pantalla **Registro** con el botón **Volver**.

---

## Problemas comunes y soluciones rápidas

- **El celular no carga la app al escanear el QR:** verifica que la PC y el celular estén en el mismo Wi-Fi, o prueba con `npx.cmd expo start --tunnel`.
- **Error de scripts en PowerShell:** usa `npm.cmd` y `npx.cmd` o abre la terminal **CMD (Símbolo del sistema)**.
- **La pantalla web se queda en blanco o con caché vieja:** detén el servidor con `Ctrl + C` y vuelve a correr `npx.cmd expo start --web --clear`.

export function validateFullName(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Ingresa tu nombre completo.';
  }
  const lettersOnly = trimmed.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]/g, '');
  if (lettersOnly.length < 3) {
    return 'El nombre debe tener al menos 3 letras.';
  }
  return undefined;
}

export function validatePhone(value: string): string | undefined {
  if (!value.trim()) {
    return 'Ingresa tu número de celular.';
  }
  if (!/^9\d{8}$/.test(value)) {
    return 'El celular debe tener 9 dígitos y empezar con 9.';
  }
  return undefined;
}

export function validateEmail(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Ingresa tu correo electrónico.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
    return 'Ingresa un correo electrónico válido.';
  }
  return undefined;
}

export function validatePassword(value: string): string | undefined {
  if (!value) {
    return 'Ingresa tu contraseña.';
  }
  if (value.length < 6) {
    return 'La contraseña debe tener al menos 6 caracteres.';
  }
  return undefined;
}

export const REGEX_PASSWORD = /^(?=.*[a-záéíóúñ])(?=.*[A-ZÁÉÍÓÚÑ])(?=.*\d).{8,40}$/;

export const MENSAJE_PASSWORD = 'La contraseña debe tener entre 8 y 40 caracteres, una mayúscula, una minúscula y un número.';

export const requisitosPassword = (password, confirmacion) => [
  { texto: 'Entre 8 y 40 caracteres', cumple: password.length >= 8 && password.length <= 40 },
  { texto: 'Una letra mayúscula', cumple: /[A-ZÁÉÍÓÚÑ]/.test(password) },
  { texto: 'Una letra minúscula', cumple: /[a-záéíóúñ]/.test(password) },
  { texto: 'Un número', cumple: /\d/.test(password) },
  { texto: 'Las dos contraseñas coinciden', cumple: password.length > 0 && password === confirmacion }
];

export const passwordValida = (password, confirmacion) => {
  return requisitosPassword(password, confirmacion).every((requisito) => requisito.cumple);
};

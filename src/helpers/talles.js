export const TALLES = {
  indumentaria: ['S', 'M', 'L', 'XL', 'XXL'],
  botines: ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45']
};

export const usaTalles = (categoria) => Boolean(TALLES[categoria]);

export const stockDeTalle = (producto, talle) => {
  if (!usaTalles(producto?.categoria)) return Number(producto?.stock || 0);
  if (!talle) return 0;
  return Number(producto?.stockTalles?.[talle] || 0);
};

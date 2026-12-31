export function clampQuantity(quantity) {
  return Math.max(0, Math.min(20, quantity));
}

export function calculateTotals(menu, cart, village) {
  const food = menu.reduce(
    (sum, item) => sum + Number(item.price) * (cart[item.name] || 0),
    0,
  );
  const delivery = food && village ? Number(village.charge) : 0;
  return { food, delivery, total: food + delivery };
}

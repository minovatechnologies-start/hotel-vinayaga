import test from "node:test";
import assert from "node:assert/strict";
import { calculateTotals, clampQuantity } from "../src/order-utils.js";

test("quantity stays between zero and twenty", () => {
  assert.equal(clampQuantity(-1), 0);
  assert.equal(clampQuantity(21), 20);
  assert.equal(clampQuantity(4), 4);
});

test("totals include delivery only when food is in the cart", () => {
  const menu = [{ name: "Dosa", price: 20 }];
  const village = { charge: 15 };

  assert.deepEqual(calculateTotals(menu, {}, village), {
    food: 0,
    delivery: 0,
    total: 0,
  });
  assert.deepEqual(calculateTotals(menu, { Dosa: 5 }, village), {
    food: 100,
    delivery: 15,
    total: 115,
  });
});

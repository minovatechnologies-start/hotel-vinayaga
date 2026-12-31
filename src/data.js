export const DEMO_DATA = {
  menu: [
    ["Idli", 15],
    ["Dosa", 20],
    ["Parotta", 20],
    ["Chapathi", 20],
    ["Roast", 40],
    ["Onion Dosa", 40],
    ["Egg Dosa", 30],
    ["Egg Onion Dosa", 50],
    ["Egg Roast", 55],
    ["Kothu Parotta", 100],
    ["Leaf Parotta - Chicken", 120],
    ["Leaf Parotta - Kudal", 120],
    ["Omelette", 20],
    ["Egg Poriyal", 20],
    ["Kalaki", 15],
    ["Chicken", 100],
    ["Kudal", 100],
  ].map(([name, price]) => ({ name, price, available: true })),
  villages: [
    { name: "Village 1", charge: 15, landmarks: ["Bus stop", "Koil"] },
    { name: "Village 2", charge: 25, landmarks: ["School", "Ration kadai"] },
  ],
};

export const ORDER_STEPS = [
  ["New", "📝 Order வந்துடுச்சு"],
  ["Confirmed", "👍 Confirm ஆயிடுச்சு"],
  ["Cooking", "🍳 Food ready ஆகுது"],
  ["Out for delivery", "🛵 வந்துட்டு இருக்கு · On the way"],
  ["Delivered", "✅ Delivered"],
];

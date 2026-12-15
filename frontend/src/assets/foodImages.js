const createFoodSvg = (bg, accent, label, subtitle) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520">
    <rect width="800" height="520" fill="${bg}" />
    <circle cx="670" cy="110" r="150" fill="#F5DCE8" fill-opacity="0.55" />
    <circle cx="130" cy="430" r="140" fill="#F5EFD9" fill-opacity="0.7" />
    <rect x="76" y="76" width="648" height="368" rx="32" fill="#FFFFFF" fill-opacity="0.9" stroke="#EAE8E2" stroke-width="2" />
    <circle cx="400" cy="212" r="68" fill="${accent}" fill-opacity="0.1" />
    <path d="M368 225c0-25 22-46 48-46 10 0 20 4 28 10-8 23-26 40-50 45-9 2-17 1-26-3v-6zm-4 17h72c0 17-16 31-36 31s-36-14-36-31z" fill="${accent}" />
    <text x="400" y="328" text-anchor="middle" font-family="Outfit, Inter, sans-serif" font-size="26" font-weight="700" fill="#171717">${label}</text>
    <text x="400" y="362" text-anchor="middle" font-family="Inter, sans-serif" font-size="15" font-weight="500" fill="#777777">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const SAMPLE_FOOD_IMAGES = {
  cookedMeals: createFoodSvg('#F7F4EE', '#2857F5', 'Warm Prepared Meals', 'Freshly packed surplus portions'),
  bakery: createFoodSvg('#F5EFE6', '#171717', 'Artisan Bakery Batch', 'Same-day breads & pastries'),
  produce: createFoodSvg('#F4F5F0', '#2857F5', 'Fresh Farm Produce', 'Sorted seasonal vegetables & fruit'),
  eventBuffet: createFoodSvg('#F5ECEA', '#171717', 'Banquet & Event Surplus', 'Hygienically sealed catering trays'),
  dairy: createFoodSvg('#F2F4F8', '#2857F5', 'Chilled Dairy & Beverages', 'Temperature-kept sealed packs'),
};

/*
  SM Sport Performance: shop products
  -----------------------------------
  Every product in the shop comes from this list. To change a price, a name or the
  wording, edit the values between the quote marks and save. To add a product, copy
  one block from { to }, paste it below, and give it a new id.

  What each setting does:
    id        A short unique name, letters, numbers and dashes only, e.g. 'team-tee'.
    name      The product name shown on the card.
    category  One of: 'merch', 'parts', 'care', 'workshop'.
    price     Price in pounds, e.g. 25 or 12.5. Leave out (or null) for "Price on request".
    blurb     One or two short sentences about the product.
    option    Optional. A choice the customer has to make, like a size:
                { name: 'Size', values: ['S', 'M', 'L'] }
              Add prices: [..] (one per value) if each choice has its own price.
    badge     Optional short label on the card, e.g. 'New' or 'Best seller'.
    stock     'in' (in stock), 'low' (low stock) or 'order' (ordered in for you).
    fitting   true if we can fit it in the workshop. Shows "Fitting available".
    art       The drawing shown on the card: tee, hoodie, cap, stickers, keyring,
              freshener, oil, fluid, hose, intercooler, coilover, wheel, handbrake,
              hub, chip, flag, align, voucher.
    image     Optional. A photo instead of the drawing, e.g. 'assets/img/shop/tee.webp'.

  The products below are examples to show how the shop works. Change the names,
  prices and stock to what you actually sell before going live.
*/
window.PRODUCTS = [
  /* ---------- Merch ---------- */
  {
    id: 'team-tee',
    name: 'SMSP Team Tee',
    category: 'merch',
    price: 25,
    blurb: 'Heavyweight black cotton tee with the shard logo on the chest and the livery print across the back.',
    option: { name: 'Size', values: ['S', 'M', 'L', 'XL', 'XXL'] },
    badge: 'Best seller',
    stock: 'in',
    art: 'tee',
  },
  {
    id: 'shard-hoodie',
    name: 'Shard Logo Hoodie',
    category: 'merch',
    price: 45,
    blurb: 'Warm, workshop-proof hoodie with a red livery stripe down each sleeve.',
    option: { name: 'Size', values: ['S', 'M', 'L', 'XL', 'XXL'] },
    stock: 'in',
    art: 'hoodie',
  },
  {
    id: 'pit-cap',
    name: 'Pit Crew Snapback',
    category: 'merch',
    price: 20,
    blurb: 'Black snapback with an embroidered logo and a red underbrim. One size fits most.',
    badge: 'New',
    stock: 'low',
    art: 'cap',
  },
  {
    id: 'sticker-pack',
    name: 'Livery Sticker Pack',
    category: 'merch',
    price: 8,
    blurb: 'Five weatherproof vinyl decals: the logo, shard slashes and a "Built to drive" strip.',
    stock: 'in',
    art: 'stickers',
  },
  {
    id: 'screen-banner',
    name: 'Windscreen Banner',
    category: 'merch',
    price: 15,
    blurb: 'Cut-vinyl SM Sport Performance sun strip, 130cm wide. Pick white or red letters.',
    option: { name: 'Colour', values: ['White', 'Red'] },
    stock: 'in',
    art: 'stickers',
  },
  {
    id: 'plate-keyring',
    name: 'Shard Keyring',
    category: 'merch',
    price: 6,
    blurb: 'Laser-cut steel keyring in the shape of the logo shard, with a red enamel fill.',
    stock: 'in',
    art: 'keyring',
  },
  {
    id: 'air-freshener',
    name: 'Hanging Air Freshener',
    category: 'merch',
    price: 4,
    blurb: 'Logo air freshener for the mirror. Choose your scent.',
    option: { name: 'Scent', values: ['Cherry', 'New car', 'Black ice'] },
    stock: 'in',
    art: 'freshener',
  },

  /* ---------- Performance parts ---------- */
  {
    id: 'coilovers',
    name: 'Adjustable Coilover Kit',
    category: 'parts',
    price: 749,
    blurb: 'Height and 30-way damping adjustable coilovers for road, track and drift. Tell us your car and we will check fitment.',
    badge: 'Popular',
    stock: 'order',
    fitting: true,
    art: 'coilover',
  },
  {
    id: 'angle-kit',
    name: 'Drift Steering Angle Kit',
    category: 'parts',
    price: 349,
    blurb: 'Modified knuckles and extended lower arms for more lock and less spin. Popular on 350Z and S-chassis builds.',
    stock: 'order',
    fitting: true,
    art: 'wheel',
  },
  {
    id: 'hydro-handbrake',
    name: 'Hydraulic Handbrake',
    category: 'parts',
    price: 120,
    blurb: 'Vertical hydraulic handbrake lever with a twin-piston master cylinder. Plumbed in and bled by us if you like.',
    stock: 'in',
    fitting: true,
    art: 'handbrake',
  },
  {
    id: 'silicone-hoses',
    name: 'Silicone Turbo Hose Kit',
    category: 'parts',
    price: 89,
    blurb: 'Four-ply reinforced silicone boost hoses and stainless clamps. Stops split pipes losing you boost.',
    option: { name: 'Colour', values: ['Red', 'Black'] },
    stock: 'in',
    fitting: true,
    art: 'hose',
  },
  {
    id: 'fmic',
    name: 'Front-Mount Intercooler Kit',
    category: 'parts',
    price: 295,
    blurb: 'Bar-and-plate core with polished alloy pipework. Lower intake temps and more consistent power.',
    stock: 'order',
    fitting: true,
    art: 'intercooler',
  },
  {
    id: 'quick-release',
    name: 'Quick-Release Steering Hub',
    category: 'parts',
    price: 55,
    blurb: 'Ball-lock quick release for 6-bolt steering wheels. Easy in and out with a bucket seat and cage.',
    stock: 'low',
    art: 'hub',
  },

  /* ---------- Oils & car care ---------- */
  {
    id: 'oil-5w30',
    name: 'Fully Synthetic 5W-30, 5L',
    category: 'care',
    price: 38,
    blurb: 'The oil we use on most services. Check your handbook for the right grade, or ask us.',
    stock: 'in',
    art: 'oil',
  },
  {
    id: 'oil-10w60',
    name: 'Race 10W-60, 5L',
    category: 'care',
    price: 62,
    blurb: 'High-temperature fully synthetic oil for track days and hard-driven turbo engines.',
    stock: 'in',
    art: 'oil',
  },
  {
    id: 'brake-fluid',
    name: 'DOT 4 Racing Brake Fluid, 500ml',
    category: 'care',
    price: 14,
    blurb: 'High boiling point fluid that keeps the pedal firm after a hard session.',
    stock: 'in',
    art: 'fluid',
  },

  /* ---------- Workshop packages ---------- */
  {
    id: 'stage-1',
    name: 'Stage 1 Remap',
    category: 'workshop',
    price: 299,
    blurb: 'Health check, data log and a custom map for your car on standard hardware. We book you in once your order is in.',
    badge: 'Book in',
    stock: 'in',
    art: 'chip',
  },
  {
    id: 'track-prep',
    name: 'Track Day Prep',
    category: 'workshop',
    price: 149,
    blurb: 'Brakes, fluids, tyres, wheel bearings and a full safety check before you head out.',
    stock: 'in',
    art: 'flag',
  },
  {
    id: 'alignment',
    name: 'Alignment & Corner Weights',
    category: 'workshop',
    price: 120,
    blurb: 'Full four-wheel geometry set-up for road, track or drift, with corner weighting.',
    stock: 'in',
    art: 'align',
  },
  {
    id: 'gift-voucher',
    name: 'Gift Voucher',
    category: 'workshop',
    blurb: 'Spend it on anything in the shop or any work in the workshop. Valid for 12 months.',
    option: { name: 'Value', values: ['£25', '£50', '£100', '£250'], prices: [25, 50, 100, 250] },
    badge: 'Gift idea',
    stock: 'in',
    art: 'voucher',
  },
];

// The shop's tabs, in order. The key matches "category" above.
window.SHOP_CATEGORIES = {
  merch: 'Merch',
  parts: 'Performance parts',
  care: 'Oils & care',
  workshop: 'Workshop packages',
};

// Products to show on the home page, by id.
window.SHOP_FEATURED = ['team-tee', 'coilovers', 'stage-1', 'gift-voucher'];

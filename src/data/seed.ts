import type { AppState, DeliveryLocation, DietaryTag, Order, Product, ProductCategory } from '../types.ts';

export const HERO_BANNER_IMG = '/src/assets/images/hero_veggies_banner_1798363391859.jpg';

const IMG_TOMATOES = '/src/assets/images/prod_tomatoes_1798363392092.jpg';
const IMG_AVOCADO = '/src/assets/images/prod_avocado_1798363392254.jpg';
const IMG_MILK = '/src/assets/images/prod_milk_1798363392142.jpg';
const IMG_PANEER = '/src/assets/images/prod_paneer_1798363393227.jpg';
const IMG_MILLETS = '/src/assets/images/prod_millets_1798363392254.jpg';

// Secondary product photos from Stitch design artifacts (with resilient fallback)
const IMG_BANANA =
  'https://lh3.googleusercontent.com/aida/ALJJyrAh4l6Lxtc2iMOiMuSsxofMK3bn9Rye3AdMDi9KPJoxzbNHYy7t_vjEX5Vey5NYverSKuR7si7EKBAwx3PGaZBNgaEMND3A2F_4qAe2zamPBNOaM-2chYkVN_BFqZUJ44JYUpsqHXSVukFW_QI3ylN-7_3bXqjzT_y8c2Uh9_Uouhp66S17eLZaxH9l-7WDgoGHVrrk7qyT2_mYQsbA7hGBa9861gzsoD_AQtdjUZiXmMP42rc';
const IMG_SNACKS =
  'https://lh3.googleusercontent.com/aida/ALJJyrAFY68qZkjF6dWad98vWn5Qgr4UkqMfB7De55Zu3w9OxCr8vNynk5jxfyMKrOIl07OLzDAjbd4JeA6MZXnvSwpIf8ry30qERXulZVSC9GVMaZo0wQlpfe52NSrJSgn_Om3_YZhMvmNJwQ4LGYK7-rkZEKTrJCPl1EsD2ZlyNcEI2vzt9qV_B1eQDCeo-hPGLMuO2vBHYausCrnwySfLIGBqLzc_5geqSK1Ng7nDby0QL8x2uA';
const IMG_SPINACH =
  'https://lh3.googleusercontent.com/aida/ALJJyrAYw1yjgsoQQASCjyl8DrxR_CVAPW0Oyivo4n-MH4NN8cSO1UXKzr_3qPOTPZytjYH8Jb3H_QEkkQepmRrFGbUdPynHJ-gQN29N3AmXXxjofmxKbGH11LMj1pqCnaRUNh3psSU3vzUaWVh-VMmTf5WrlczmKUOcbsOvTBi4YtlqHifPALkFsG2YIJOsgfJti7MkEIfoXU0Mu54F8piJVPRo3YKUvz1VodU4BqmV9SGsho6MpfEu';
const IMG_EGGS =
  'https://lh3.googleusercontent.com/aida/ALJJyrAcpzl2PHb8OhKif1JJD1C_1Ryx7VS90RgihLWbhITAGfuQsgLYHisnbZWiRFzgylbGOvFh929wMXS0L_RIToLs0rt9GZgIes1WP_XqIRWqmTOQp4HT9voiwOfLXPXHOc8U0TAJ2fp8nX6nlCyMOBOUhnf0T6Dpm-xe6NodQBklRy9rY8faIL_BwX6HeiRkr--RmRCfZ4dxzIMOnQIV99riNGEz8mxDDonyNX0tpWVj0sBP';
const IMG_OIL =
  'https://lh3.googleusercontent.com/aida/ALJJyrD6me0w8d8zd6a3b68uhD1lg0rWNhpsV_HaZ_asGejs-hGXKyAbIvvAY3GNPA74zeC9fQc84IQS9pVKKMYTFBzU2R8TR5QeUQ8jCfDuMKXW9pT_PTzjs9LFUHWxQZ_GNYeyRrDCSJM2UvsG42_P-Fp6RH90crcuoLyRpxWXDVHXJ1dgCh9ubYox8Ji7P0nnzYvtnsZOBxScstqjOP0a0cfkOBDJYa9H4B0LnkDLqTt-Zp8';
const IMG_HOUSEHOLD =
  'https://lh3.googleusercontent.com/aida/ALJJyrCVktqvbQdxLSPpdtP2bqRGH5WAlF8tjpGAeCXr4nq2UgktObWoOUHAG_TJBqLJhl08YKQv5F-auOmGBLaZfmswsJixjJU-xWPJk1_yHGLZFvNfy5RVz_OLbt9n_M5NJWc1KbektKLuXmqlLyWCogYL9mM6kXN-EXFUsylaWww9Z3VmNt5k7eF3YlkhkECCCijndtMbGfgjTBAKdD2Dp0ISca4f3qtClQBYuhHH4wsg0Lxmgctj8S4u';

export const CATEGORY_TILES: Array<{
  label: string;
  category: Exclude<ProductCategory, 'All'>;
  img: string;
}> = [
  { label: 'Veggies', category: 'Fresh Produce', img: IMG_SPINACH },
  { label: 'Fruits', category: 'Fresh Produce', img: IMG_BANANA },
  { label: 'Dairy', category: 'Dairy & Eggs', img: IMG_MILK },
  { label: 'Millets', category: 'Millets & Staples', img: IMG_MILLETS },
];

export const CATEGORIES: ProductCategory[] = [
  'All',
  'Fresh Produce',
  'Dairy & Eggs',
  'Millets & Staples',
  'Snacks & Drinks',
  'Household',
];

export const DIETARY_TAGS: DietaryTag[] = ['Organic', 'Vegan', 'High Protein'];

export const ORDER_STEPS = ['Confirmed', 'Packing', 'Out for Delivery', 'Delivered'] as const;

export const DELIVERY_LOCATIONS: DeliveryLocation[] = [
  {
    id: 'rs-puram',
    label: 'RS Puram, Coimbatore',
    shortArea: 'Home · RS Puram',
    etaMins: 11,
    hubName: 'Bucket Buy Dark Store #04',
  },
  {
    id: 'race-course',
    label: 'Race Course, Coimbatore',
    shortArea: 'Home · Race Course',
    etaMins: 9,
    hubName: 'Bucket Buy Dark Store #04',
  },
  {
    id: 'peelamedu',
    label: 'Avinashi Rd, Peelamedu',
    shortArea: 'Work · Peelamedu',
    etaMins: 14,
    hubName: 'Bucket Buy Dark Store #02',
  },
  {
    id: 'saibaba-colony',
    label: 'Saibaba Colony, Coimbatore',
    shortArea: 'Home · Saibaba Colony',
    etaMins: 12,
    hubName: 'Bucket Buy Dark Store #01',
  },
];

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'sku-tomato',
    name: 'Vine Tomatoes',
    category: 'Fresh Produce',
    price: 38,
    mrp: 52,
    unit: '500 g',
    weights: ['250 g', '500 g', '1 kg'],
    stock: 24,
    tags: ['Organic', 'Vegan'],
    img: IMG_TOMATOES,
  },
  {
    id: 'sku-avocado',
    name: 'Hass Avocado',
    category: 'Fresh Produce',
    price: 149,
    mrp: 199,
    unit: '2 pcs',
    weights: ['1 pc', '2 pcs', '4 pcs'],
    stock: 14,
    tags: ['Organic', 'Vegan'],
    img: IMG_AVOCADO,
  },
  {
    id: 'sku-milk',
    name: 'Farm A2 Toned Milk',
    category: 'Dairy & Eggs',
    price: 68,
    mrp: 75,
    unit: '1 L',
    weights: ['500 ml', '1 L'],
    stock: 30,
    tags: ['High Protein'],
    img: IMG_MILK,
  },
  {
    id: 'sku-paneer',
    name: 'Organic Malai Paneer',
    category: 'Dairy & Eggs',
    price: 95,
    mrp: 115,
    unit: '200 g',
    weights: ['200 g', '400 g'],
    stock: 6,
    tags: ['Organic', 'High Protein'],
    img: IMG_PANEER,
  },
  {
    id: 'sku-millets',
    name: 'Organic Foxtail Millet',
    category: 'Millets & Staples',
    price: 85,
    mrp: 110,
    unit: '500 g',
    weights: ['500 g', '1 kg'],
    stock: 18,
    tags: ['Organic', 'Vegan', 'High Protein'],
    img: IMG_MILLETS,
  },
  {
    id: 'sku-banana',
    name: 'Robusta Bananas',
    category: 'Fresh Produce',
    price: 56,
    mrp: 68,
    unit: '1 dozen',
    weights: ['6 pcs', '1 dozen'],
    stock: 22,
    tags: ['Vegan'],
    img: IMG_BANANA,
  },
  {
    id: 'sku-snacks',
    name: 'Roasted Masala Makhana',
    category: 'Snacks & Drinks',
    price: 120,
    mrp: 150,
    unit: '100 g',
    weights: ['100 g', '250 g'],
    stock: 15,
    tags: ['Vegan', 'High Protein'],
    img: IMG_SNACKS,
  },
  {
    id: 'sku-spinach',
    name: 'Organic Baby Spinach',
    category: 'Fresh Produce',
    price: 32,
    mrp: 45,
    unit: '250 g',
    weights: ['250 g', '500 g'],
    stock: 5,
    tags: ['Organic', 'Vegan'],
    img: IMG_SPINACH,
  },
  {
    id: 'sku-eggs',
    name: 'Free-Range Brown Eggs',
    category: 'Dairy & Eggs',
    price: 88,
    mrp: 105,
    unit: '6 pcs',
    weights: ['6 pcs', '12 pcs'],
    stock: 19,
    tags: ['High Protein'],
    img: IMG_EGGS,
  },
  {
    id: 'sku-oil',
    name: 'Cold-Pressed Groundnut Oil',
    category: 'Millets & Staples',
    price: 245,
    mrp: 290,
    unit: '1 L',
    weights: ['500 ml', '1 L'],
    stock: 11,
    tags: ['Organic', 'Vegan'],
    img: IMG_OIL,
  },
  {
    id: 'sku-dishwash',
    name: 'Plant-Based Lemon Dishwash',
    category: 'Household',
    price: 135,
    mrp: 165,
    unit: '500 ml',
    weights: ['500 ml', '1 L'],
    stock: 16,
    tags: ['Organic'],
    img: IMG_HOUSEHOLD,
  },
  {
    id: 'sku-almond-milk',
    name: 'Unsweetened Almond Milk',
    category: 'Dairy & Eggs',
    price: 195,
    mrp: 230,
    unit: '1 L',
    weights: ['1 L'],
    stock: 0,
    tags: ['Vegan'],
    img: IMG_MILK,
  },
  {
    id: 'sku-ragi',
    name: 'Sprouted Ragi Flour',
    category: 'Millets & Staples',
    price: 78,
    mrp: 95,
    unit: '500 g',
    weights: ['500 g', '1 kg'],
    stock: 20,
    tags: ['Organic', 'Vegan', 'High Protein'],
    img: IMG_MILLETS,
  },
  {
    id: 'sku-curd',
    name: 'Probiotic Greek Curd',
    category: 'Dairy & Eggs',
    price: 65,
    mrp: 80,
    unit: '400 g',
    weights: ['200 g', '400 g'],
    stock: 12,
    tags: ['High Protein'],
    img: IMG_PANEER,
  },
  {
    id: 'sku-coconut-water',
    name: 'Tender Coconut Water',
    category: 'Snacks & Drinks',
    price: 48,
    mrp: 60,
    unit: '250 ml',
    weights: ['250 ml', '1 L'],
    stock: 25,
    tags: ['Vegan'],
    img: IMG_MILK,
  },
  {
    id: 'sku-kombucha',
    name: 'Ginger Mint Kombucha',
    category: 'Snacks & Drinks',
    price: 110,
    mrp: 135,
    unit: '330 ml',
    weights: ['330 ml'],
    stock: 4,
    tags: ['Organic', 'Vegan'],
    img: IMG_SNACKS,
  },
  {
    id: 'sku-chana',
    name: 'Organic Kabuli Chana',
    category: 'Millets & Staples',
    price: 115,
    mrp: 140,
    unit: '500 g',
    weights: ['500 g', '1 kg'],
    stock: 17,
    tags: ['Organic', 'Vegan', 'High Protein'],
    img: IMG_MILLETS,
  },
  {
    id: 'sku-coriander',
    name: 'Fresh Coriander & Mint',
    category: 'Fresh Produce',
    price: 22,
    mrp: 30,
    unit: '150 g',
    weights: ['150 g', '300 g'],
    stock: 28,
    tags: ['Organic', 'Vegan'],
    img: IMG_SPINACH,
  },
  {
    id: 'sku-laundry',
    name: 'Eco-Bio Liquid Detergent',
    category: 'Household',
    price: 260,
    mrp: 320,
    unit: '1 L',
    weights: ['1 L', '2 L'],
    stock: 9,
    tags: ['Organic'],
    img: IMG_HOUSEHOLD,
  },
  {
    id: 'sku-peanut-butter',
    name: 'Unsweetened Peanut Butter',
    category: 'Snacks & Drinks',
    price: 175,
    mrp: 210,
    unit: '350 g',
    weights: ['350 g', '700 g'],
    stock: 13,
    tags: ['Vegan', 'High Protein'],
    img: IMG_SNACKS,
  },
];

export const SEED_ORDERS: Order[] = [
  {
    id: 'FB-2381',
    customer: 'Ananya Krishnan',
    address: '42 Green Valley, Race Course',
    status: 'Out for Delivery',
    stepIndex: 2,
    total: 286,
    slot: 'Express 15–20 mins',
    paymentMethod: 'UPI',
    items: [
      { id: 'sku-tomato', name: 'Vine Tomatoes', qty: 1, picked: true },
      { id: 'sku-banana', name: 'Robusta Bananas', qty: 1, picked: true },
      { id: 'sku-milk', name: 'Farm A2 Toned Milk', qty: 1, picked: true },
    ],
  },
  {
    id: 'FB-2374',
    customer: 'Karthik Raja',
    address: '18 Avinashi Road, Peelamedu',
    status: 'Delivered',
    stepIndex: 3,
    total: 412,
    slot: 'Morning 7–9 AM',
    paymentMethod: 'Card',
    items: [
      { id: 'sku-millets', name: 'Organic Foxtail Millet', qty: 2, picked: true },
      { id: 'sku-paneer', name: 'Organic Malai Paneer', qty: 1, picked: true },
    ],
  },
];

export const RECIPE_PRESETS: Record<string, { label: string; description: string; skuIds: string[] }> = {
  'Vegetable Biryani': {
    label: 'Vegetable Biryani',
    description: 'Wholesome millet biryani with fresh herbs, curd, and groundnut oil.',
    skuIds: ['sku-millets', 'sku-tomato', 'sku-coriander', 'sku-curd', 'sku-oil'],
  },
  'Masala Dosa': {
    label: 'Masala Dosa',
    description: 'Crispy sprouted ragi dosa batter paired with fresh tomato-mint chutney.',
    skuIds: ['sku-ragi', 'sku-oil', 'sku-tomato', 'sku-coriander'],
  },
  'High-Protein Salad': {
    label: 'High-Protein Salad',
    description: 'Nutrient-dense bowl with avocado, baby spinach, paneer, and chana.',
    skuIds: ['sku-avocado', 'sku-spinach', 'sku-paneer', 'sku-tomato', 'sku-chana'],
  },
};

export const SMART_SWAPS = [
  {
    id: 'swap-millet',
    title: 'Regular White Rice → Organic Foxtail Millet',
    detail: '2x Protein & Low GI · ₹85 / 500 g',
    targetSkuId: 'sku-millets',
  },
  {
    id: 'swap-milk',
    title: 'Out-of-Stock Almond Milk → Farm A2 Toned Milk',
    detail: 'In Stock · 11-min express · ₹68 / 1 L',
    targetSkuId: 'sku-milk',
  },
  {
    id: 'swap-flour',
    title: 'Refined Flour → Sprouted Ragi Flour',
    detail: 'Stone-ground calcium rich · ₹78 / 500 g',
    targetSkuId: 'sku-ragi',
  },
];

export const DEFAULT_STATE: AppState = {
  role: 'customer',
  category: 'All',
  dietary: null,
  sort: 'featured',
  search: '',
  promoApplied: false,
  promoCode: '',
  locationId: 'rs-puram',
  products: SEED_PRODUCTS,
  cart: {
    'sku-tomato': 1,
    'sku-avocado': 1,
    'sku-paneer': 1,
  },
  selectedWeights: {},
  orders: SEED_ORDERS,
  riderEarnings: 1480,
  riderDeliveries: 14,
  riderBaseEarnings: 1230,
  riderTips: 250,
};

export const FALLBACK_NEW_SKU_IMAGE = IMG_TOMATOES;

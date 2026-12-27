export type RoleView = 'customer' | 'admin' | 'rider';

export type ProductCategory =
  | 'All'
  | 'Fresh Produce'
  | 'Dairy & Eggs'
  | 'Millets & Staples'
  | 'Snacks & Drinks'
  | 'Household';

export type DietaryTag = 'Organic' | 'Vegan' | 'High Protein';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'discount';

export type OrderStatus = 'Confirmed' | 'Packing' | 'Out for Delivery' | 'Delivered';

export type AiTab = 'recipe' | 'quicklist' | 'swaps';

export interface Product {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'All'>;
  price: number;
  mrp: number;
  unit: string;
  weights: string[];
  stock: number;
  tags: DietaryTag[];
  img: string;
}

export interface OrderItem {
  id: string;
  name: string;
  qty: number;
  picked: boolean;
  substituted?: boolean;
}

export interface Order {
  id: string;
  customer: string;
  address: string;
  status: OrderStatus;
  stepIndex: number;
  total: number;
  slot: string;
  paymentMethod?: string;
  items: OrderItem[];
}

export interface DeliveryLocation {
  id: string;
  label: string;
  shortArea: string;
  etaMins: number;
  hubName: string;
}

export interface AppState {
  role: RoleView;
  category: ProductCategory;
  dietary: DietaryTag | null;
  sort: SortOption;
  search: string;
  promoApplied: boolean;
  promoCode: string;
  locationId: string;
  products: Product[];
  cart: Record<string, number>;
  selectedWeights: Record<string, string>;
  orders: Order[];
  riderEarnings: number;
  riderDeliveries: number;
  riderBaseEarnings: number;
  riderTips: number;
}

export interface CartMetrics {
  count: number;
  subtotal: number;
  mrpTotal: number;
  delivery: number;
  gst: number;
  promoDiscount: number;
  savings: number;
  total: number;
}

export type Lang = 'fr' | 'ar';

export type ThemeMode = 'light' | 'dark';

export type ViewerMode = '3d' | 'photo';

export type LightingPreset = 'marrakech' | 'majorelle' | 'atlas';

export type PageRoute = 'home' | 'product' | 'bag';

export interface ProductFinish {
  id: string;
  labelFr: string;
  labelAr: string;
  swatchHex: string;
  filterCss: string;
}

export interface ProductStorageOption {
  id: string;
  label: string;
  priceMad: number;
}

export interface ProductCatalogItem {
  id: 'iphone-16-pro' | 'macbook-pro-14' | 'apple-watch-ultra-2';
  navAnchor: 'iphone' | 'mac' | 'watch';
  name: string;
  taglineFr: string;
  taglineAr: string;
  kickerFr: string;
  kickerAr: string;
  shortSpecFr: string;
  shortSpecAr: string;
  imageUrl: string;
  heroImageUrl?: string;
  finishes: ProductFinish[];
  storageOptions: ProductStorageOption[];
}

export interface CartItem {
  id: string;
  productId: ProductCatalogItem['id'];
  name: string;
  variantLabelFr: string;
  variantLabelAr: string;
  unitPriceMad: number;
  quantity: number;
  imageUrl: string;
}

export type DeliveryMethod = 'pickup' | 'home';
export type PickupStoreId = 'morocco-mall' | 'arribat-center';
export type PaymentMethod = 'cmi' | 'card' | 'cod';

export interface OrderConfirmation {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  deliveryMethod: DeliveryMethod;
  pickupStore?: PickupStoreId;
  deliveryCity?: string;
  deliveryAddress?: string;
  paymentMethod: PaymentMethod;
  items: CartItem[];
  subtotalMad: number;
  shippingMad: number;
  tvaMad: number;
  totalMad: number;
}

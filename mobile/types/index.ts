export type UserRole = 'customer' | 'vendor';
export type ProductCategory = 'automotive' | 'electronics' | 'furniture' | 'clothing' | 'other';
export type OfferStatus = 'pending' | 'countered' | 'accepted' | 'declined' | 'expired';
export type NotificationType = 'offer' | 'search_match' | 'image_search' | 'system';

export interface User {
  id: number;
  name: string;
  phone: string;
  role: UserRole;
  fcm_token?: string;
  email?: string | null;
}

export interface Product {
  id: number;
  vendor_id: number;
  name: string;
  description: string;
  price: number;
  category: ProductCategory;
  lat: number;
  lng: number;
  images: string[];
  distance?: number;
  vendor?: User;
  is_active?: boolean;
}

export interface Offer {
  id: number;
  product_id?: number;
  customer_id?: number;
  offer_price: number;
  counter_price?: number | null;
  status: OfferStatus;
  expires_at?: string | null;
  product?: Product;
  customer?: User;
}

export interface ImageSearch {
  id: number;
  file_path: string;
  search_results: Product[];
  expires_at: string;
}

export interface Subscription {
  active: boolean;
  plan?: string;
  ends_at?: string | null;
  status?: string | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ResourceCollection<T> {
  data: T[];
  links?: Record<string, unknown>;
  meta?: Record<string, unknown>;
}

export interface LocationCoords {
  lat: number;
  lng: number;
}

export interface AuthPayload {
  user: User;
  token: string;
}

export interface ContactDetails {
  phone: string;
  lat: number;
  lng: number;
  vendorName?: string;
  productName?: string;
}

export interface ImageSearchResult {
  imageSearchId: number;
  labels: string[];
  products: Product[];
  expiresAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: NotificationType;
  data?: Record<string, string>;
  read: boolean;
  createdAt: string;
}

export interface RegisterDraft {
  name: string;
  phone: string;
  password: string;
  password_confirmation: string;
}

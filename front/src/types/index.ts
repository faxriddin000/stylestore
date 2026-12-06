export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  fullName?: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: 'customer' | 'super_admin' | 'branch_admin' | 'warehouse_manager';
  branchId?: string | Branch;
  address?: string;
  city?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Branch {
  _id: string;
  name: string;
  address: string;
  phone: string;
  workingHours: {
    open: string;
    close: string;
  };
  managerId?: string | User;
  isActive: boolean;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  isActive: boolean;
}

export interface Variant {
  _id?: string;
  color: string;
  size: string;
  sku: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  sku: string;
  brand: string;
  categoryId: Category | string;
  gender: 'men' | 'women' | 'unisex' | 'kids';
  season: 'spring' | 'summer' | 'autumn' | 'winter' | 'all-season';
  price: number;
  discountPrice?: number | null;
  images: string[];
  variants: Variant[];
  isActive: boolean;
  createdAt: string;
}

export interface StockBreakdown {
  branch: Branch | string;
  color: string;
  size: string;
  available: number;
  stock: number;
  reservedStock: number;
  isLowStock: boolean;
}

export interface Review {
  _id: string;
  customerId: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  productId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Discount {
  _id: string;
  title: string;
  type: 'percentage' | 'fixed';
  value: number;
  productIds: string[];
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface ProductDetail extends Product {
  stockBreakdown: StockBreakdown[];
  reviews: Review[];
  reviewCount: number;
  avgRating: number;
  activeDiscounts: Discount[];
}

export interface CartItem {
  productId: string;
  productName: string;
  slug: string;
  brand: string;
  image: string;
  color: string;
  size: string;
  price: number;
  originalPrice: number;
  quantity: number;
  maxStock: number;
  branchId: string;
  branchName?: string;
}

export interface OrderItem {
  productId: string | Product;
  productName: string;
  color: string;
  size: string;
  quantity: number;
  price: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  customerId: User | string;
  branchId: Branch | string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryPrice: number;
  totalPrice: number;
  customerName: string;
  phone: string;
  address?: string;
  city?: string;
  deliveryMethod: 'pickup' | 'delivery';
  paymentMethod: 'cash' | 'card' | 'transfer';
  paymentStatus: 'pending' | 'paid' | 'refunded';
  orderStatus: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
  notes?: string;
  createdAt: string;
}

export type Language = 'fr' | 'en' | 'ar';

export type PageId =
  | 'home'
  | 'about'
  | 'services'
  | 'catalog'
  | 'product'
  | 'pricing'
  | 'faq'
  | 'blog'
  | 'contact'
  | 'member'
  | 'admin'
  | 'privacy';

export type ProfileType =
  | 'investor'
  | 'commercial'
  | 'technician'
  | 'labor_agency'
  | 'transporter'
  | 'custom';

export interface UserProfile {
  uid: string;
  email: string;
  fullName: string;
  phone?: string;
  profileType: ProfileType;
  role?: string;
  entityType?: 'physique' | 'morale';
  companyName?: string;
  idDocumentNumber?: string;
  budgetRange?: string;
  seeking?: string;
  profession?: string;
  serviceOffered?: string;
  specialty?: string;
  workerCount?: string;
  vehicleType?: string;
  vehiclePlate?: string;
  driverLicenseNumber?: string;
  carteGriseRef?: string;
  licenseRef?: string;
  availabilityHours?: string;
  serviceZones?: string;
  country?: string;
  city?: string;
  customFields?: Record<string, string>;
  verified: boolean;
  isAdmin: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AgriProject {
  id: string;
  titleFr: string;
  titleEn: string;
  titleAr?: string;
  summaryFr: string;
  summaryEn: string;
  summaryAr?: string;
  category: string;
  categoryAr?: string;
  location: string;
  lat: number;
  lng: number;
  minBudgetMad: number;
  projectedRoi: string;
  hectares: string;
  auditStatus: 'audited' | 'in_review';
  imageUrl: string;
}

export type ProductType = 'physical' | 'digital' | 'subscription';

export type ProductCategory =
  | 'engrais'
  | 'semences'
  | 'irrigation'
  | 'transport'
  | 'etudes'
  | 'abonnements';

export interface Product {
  id: string;
  titleFr: string;
  titleEn: string;
  titleAr?: string;
  descriptionFr: string;
  descriptionEn: string;
  descriptionAr?: string;
  productType: ProductType;
  category: ProductCategory;
  location: string;
  priceMad: number;
  stock: number;
  sizes: string[];
  colors: string[];
  imageUrl: string;
  featured: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

export interface OrderItem {
  productId: string;
  title: string;
  quantity: number;
  size: string;
  color: string;
  unitPriceMad: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  paymentMethod: 'cash_on_delivery';
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  totalMad: number;
  items: OrderItem[];
  notes?: string;
  createdAt?: unknown;
}

export interface MeetingRecord {
  id: string;
  userId: string;
  requesterName: string;
  requesterEmail: string;
  requesterPhone: string;
  requesterProfile: ProfileType;
  targetParty: string;
  transactionType: string;
  location: string;
  meetingDate: string;
  meetingTime: string;
  notes?: string;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  createdAt?: unknown;
}

export interface Article {
  id: string;
  titleFr: string;
  titleEn: string;
  titleAr?: string;
  excerptFr: string;
  excerptEn: string;
  excerptAr?: string;
  contentFr: string;
  contentEn: string;
  contentAr?: string;
  category: string;
  categoryAr?: string;
  readTime: string;
  imageUrl: string;
  publishedAt: string;
}

export interface LeadRecord {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt?: unknown;
}

export interface EmailReceipt {
  id: string;
  to: string;
  ccAdmin: string;
  subject: string;
  type: string;
  timestamp: string;
  deliveredViaWebhook?: boolean;
}

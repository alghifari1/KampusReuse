export type AppScreen = 'beranda' | 'jelajahi' | 'detail' | 'jual' | 'chat' | 'profil';

export type ProfileSubView =
  | 'main'
  | 'barang-saya'
  | 'riwayat'
  | 'favorit'
  | 'keamanan'
  | 'pengaturan';

export type ListingCategory =
  | 'Buku Kuliah'
  | 'Alat Akademik'
  | 'Perlengkapan Kos'
  | 'Elektronik'
  | 'Mobilitas'
  | 'Lainnya';

export type ListingCondition =
  | 'Seperti Baru'
  | 'Sangat Baik'
  | 'Kondisi baik'
  | 'Baik'
  | 'Ada Kekurangan';

export type ListingStatus = 'available' | 'reserved' | 'sold';

export interface Listing {
  id: string;
  title: string;
  category: ListingCategory;
  price: number;
  priceNote?: string;
  condition: ListingCondition;
  location: string;
  description: string;
  completeness?: string;
  warrantyNote?: string;
  images: string[];
  sellerId: string;
  sellerName: string;
  sellerDepartment: string;
  sellerAvatar?: string;
  sellerRating?: number;
  sellerTransactions?: number;
  status: ListingStatus;
  viewsCount: number;
  createdAtMs: number;
  uploadedLabel?: string;
  isSeed?: boolean;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  department: string;
  batch?: string;
  whatsapp?: string;
  photoUrl?: string;
  verified: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestampLabel: string;
  createdAtMs: number;
  read?: boolean;
}

export interface ChatThread {
  id: string;
  listingId: string;
  listingTitle: string;
  listingPrice: number;
  listingImage?: string;
  listingStatus: 'Tersedia' | 'Dipesan' | 'Terjual';
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  sellerDepartment?: string;
  sellerAvatar?: string;
  lastMessage: string;
  lastMessageAtMs: number;
  dateLabel?: string;
  messages: ChatMessage[];
  isSeed?: boolean;
}

export interface PurchaseOrder {
  id: string;
  listingId: string;
  listingTitle: string;
  listingPrice: number;
  listingImage?: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  meetupLocation: string;
  meetupTime: string;
  note?: string;
  status: 'pending' | 'accepted' | 'completed' | 'cancelled';
  createdAtMs: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timeLabel: string;
  unread: boolean;
  targetScreen?: AppScreen;
  targetListingId?: string;
  targetChatId?: string;
}

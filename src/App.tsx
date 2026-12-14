import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutAccount,
  testConnection,
} from './firebase';
import {
  DEFAULT_GUEST_PROFILE,
  SEED_CHATS,
  SEED_LISTINGS,
  SEED_NOTIFICATIONS,
  SEED_ORDERS,
} from './data/seedCatalog';
import type {
  AppScreen,
  ChatMessage,
  ChatThread,
  Listing,
  ListingCategory,
  NotificationItem,
  ProfileSubView,
  PurchaseOrder,
  UserProfile,
} from './types';
import { formatTimeWib, sanitizeId } from './utils/format';
import { ErrorBoundary } from './components/ErrorBoundary';
import { BottomNavBar, DesktopTopBar } from './components/NavigationChrome';
import { HomeScreen } from './screens/HomeScreen';
import { ExploreScreen } from './screens/ExploreScreen';
import { DetailScreen } from './screens/DetailScreen';
import { SellScreen, type NewListingPayload } from './screens/SellScreen';
import { ChatScreen } from './screens/ChatScreen';
import { ProfileScreen } from './screens/ProfileScreen';

const LS_KEYS = {
  listings: 'kampusreuse_user_listings_v1',
  favorites: 'kampusreuse_favorites_v1',
  chats: 'kampusreuse_chats_v1',
  orders: 'kampusreuse_orders_v1',
  profile: 'kampusreuse_guest_profile_v1',
};

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function timestampToMs(ts: unknown): number {
  if (!ts) return Date.now();
  if (typeof (ts as Timestamp).toMillis === 'function') {
    return (ts as Timestamp).toMillis();
  }
  return Date.now();
}

function KampusReuseApp() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile>(() =>
    readLocalJson<UserProfile>(LS_KEYS.profile, DEFAULT_GUEST_PROFILE)
  );

  const [activeScreen, setActiveScreen] = useState<AppScreen>('beranda');
  const [previousScreen, setPreviousScreen] = useState<AppScreen>('beranda');
  const [profileSubView, setProfileSubView] = useState<ProfileSubView>('main');

  const [firestoreListings, setFirestoreListings] = useState<Listing[]>([]);
  const [localUserListings, setLocalUserListings] = useState<Listing[]>(() =>
    readLocalJson<Listing[]>(LS_KEYS.listings, [])
  );
  const [selectedListingId, setSelectedListingId] = useState<string>(SEED_LISTINGS[0].id);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ListingCategory | 'Semua'>('Semua');

  const [favorites, setFavorites] = useState<Set<string>>(
    () => new Set(readLocalJson<string[]>(LS_KEYS.favorites, ['listing-casio-fx991ex']))
  );

  const [chats, setChats] = useState<ChatThread[]>(() => {
    const saved = readLocalJson<ChatThread[]>(LS_KEYS.chats, []);
    return saved.length > 0 ? saved : SEED_CHATS;
  });
  const [activeChatId, setActiveChatId] = useState<string | null>(SEED_CHATS[0].id);

  const [orders, setOrders] = useState<PurchaseOrder[]>(() => {
    const saved = readLocalJson<PurchaseOrder[]>(LS_KEYS.orders, []);
    return saved.length > 0 ? saved : SEED_ORDERS;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(SEED_NOTIFICATIONS);
  const [showNotifications, setShowNotifications] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3000);
  }, []);

  // 1. Validate Firestore connectivity on boot
  useEffect(() => {
    testConnection();
  }, []);

  // 2. Subscribe to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        const path = `users/${user.uid}`;
        try {
          const snap = await getDoc(doc(db, 'users', user.uid));
          if (snap.exists()) {
            const d = snap.data();
            setProfile({
              uid: user.uid,
              name: String(d.name || user.displayName || 'Mahasiswa ITK'),
              email: String(d.email || user.email || ''),
              department: String(d.department || 'Institut Teknologi Kalimantan'),
              batch: d.batch ? String(d.batch) : '2024',
              whatsapp: d.whatsapp ? String(d.whatsapp) : '',
              photoUrl: d.photoUrl ? String(d.photoUrl) : user.photoURL || undefined,
              verified: Boolean(user.emailVerified),
            });
          } else {
            const newProfile: UserProfile = {
              uid: user.uid,
              name: (user.displayName || 'Mahasiswa ITK').slice(0, 80),
              email: (user.email || '').slice(0, 120),
              department: 'Institut Teknologi Kalimantan',
              batch: '2024',
              whatsapp: '',
              photoUrl: user.photoURL || undefined,
              verified: Boolean(user.emailVerified),
            };
            if (user.emailVerified) {
              await setDoc(doc(db, 'users', user.uid), {
                uid: newProfile.uid,
                name: newProfile.name,
                email: newProfile.email,
                department: newProfile.department,
                batch: newProfile.batch,
                whatsapp: '',
                photoUrl: newProfile.photoUrl || '',
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            }
            setProfile(newProfile);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, path);
        }
      } else {
        setProfile(readLocalJson<UserProfile>(LS_KEYS.profile, DEFAULT_GUEST_PROFILE));
      }
    });
    return unsub;
  }, []);

  // 3. Subscribe to public listings in Firestore
  useEffect(() => {
    const path = 'listings';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const loaded: Listing[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            title: String(d.title || ''),
            category: (d.category || 'Lainnya') as ListingCategory,
            price: Number(d.price || 0),
            priceNote: d.priceNote ? String(d.priceNote) : 'Nego tipis',
            condition: d.condition || 'Baik',
            location: String(d.location || 'Kampus ITK'),
            description: String(d.description || ''),
            completeness: d.completeness ? String(d.completeness) : 'Sesuai foto',
            warrantyNote: d.warrantyNote ? String(d.warrantyNote) : 'Cek Fisik saat COD',
            images: Array.isArray(d.images) ? d.images.map(String) : [],
            sellerId: String(d.sellerId || ''),
            sellerName: String(d.sellerName || 'Mahasiswa ITK'),
            sellerDepartment: String(d.sellerDepartment || 'ITK Balikpapan'),
            sellerAvatar: d.sellerAvatar ? String(d.sellerAvatar) : undefined,
            sellerRating: typeof d.sellerRating === 'number' ? d.sellerRating : 5.0,
            sellerTransactions:
              typeof d.sellerTransactions === 'number' ? d.sellerTransactions : 1,
            status: d.status || 'available',
            viewsCount: typeof d.viewsCount === 'number' ? d.viewsCount : 1,
            createdAtMs: timestampToMs(d.createdAt),
          };
        });
        setFirestoreListings(loaded);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );
    return unsub;
  }, []);

  // 4. Load signed-in user's favorites, chats, and orders
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    const uid = firebaseUser.uid;

    const loadUserData = async () => {
      try {
        const favSnap = await getDocs(
          query(collection(db, 'users', uid, 'favorites'), limit(50))
        );
        const favIds = new Set<string>(favSnap.docs.map((d) => d.id));
        if (favIds.size > 0) setFavorites(favIds);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, `users/${uid}/favorites`);
      }

      try {
        const buyerChatsSnap = await getDocs(
          query(collection(db, 'chats'), where('buyerId', '==', uid), limit(30))
        );
        const sellerChatsSnap = await getDocs(
          query(collection(db, 'chats'), where('sellerId', '==', uid), limit(30))
        );
        const mergedMap = new Map<string, ChatThread>();
        [...buyerChatsSnap.docs, ...sellerChatsSnap.docs].forEach((docSnap) => {
          const d = docSnap.data();
          mergedMap.set(docSnap.id, {
            id: docSnap.id,
            listingId: String(d.listingId || ''),
            listingTitle: String(d.listingTitle || ''),
            listingPrice: Number(d.listingPrice || 0),
            listingImage: d.listingImage ? String(d.listingImage) : undefined,
            listingStatus: d.listingStatus || 'Tersedia',
            buyerId: String(d.buyerId || ''),
            buyerName: String(d.buyerName || ''),
            sellerId: String(d.sellerId || ''),
            sellerName: String(d.sellerName || ''),
            sellerDepartment: d.sellerDepartment ? String(d.sellerDepartment) : undefined,
            sellerAvatar: d.sellerAvatar ? String(d.sellerAvatar) : undefined,
            lastMessage: String(d.lastMessage || ''),
            lastMessageAtMs: timestampToMs(d.lastMessageAt || d.updatedAt),
            dateLabel: 'Percakapan Tersimpan',
            messages: [],
            isSeed: false,
          });
        });
        if (mergedMap.size > 0) {
          setChats((prev) => {
            const seedOnly = prev.filter((c) => c.isSeed && !mergedMap.has(c.id));
            return [...Array.from(mergedMap.values()), ...seedOnly];
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'chats');
      }

      try {
        const buyerOrdersSnap = await getDocs(
          query(collection(db, 'orders'), where('buyerId', '==', uid), limit(30))
        );
        const sellerOrdersSnap = await getDocs(
          query(collection(db, 'orders'), where('sellerId', '==', uid), limit(30))
        );
        const orderMap = new Map<string, PurchaseOrder>();
        [...buyerOrdersSnap.docs, ...sellerOrdersSnap.docs].forEach((docSnap) => {
          const d = docSnap.data();
          orderMap.set(docSnap.id, {
            id: docSnap.id,
            listingId: String(d.listingId || ''),
            listingTitle: String(d.listingTitle || ''),
            listingPrice: Number(d.listingPrice || 0),
            listingImage: d.listingImage ? String(d.listingImage) : undefined,
            buyerId: String(d.buyerId || ''),
            buyerName: String(d.buyerName || ''),
            sellerId: String(d.sellerId || ''),
            sellerName: String(d.sellerName || ''),
            meetupLocation: String(d.meetupLocation || ''),
            meetupTime: String(d.meetupTime || ''),
            note: d.note ? String(d.note) : '',
            status: d.status || 'pending',
            createdAtMs: timestampToMs(d.createdAt),
          });
        });
        if (orderMap.size > 0) {
          setOrders((prev) => {
            const seedOnly = prev.filter((o) => o.id.startsWith('order-seed-'));
            return [...Array.from(orderMap.values()), ...seedOnly];
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'orders');
      }
    };

    loadUserData();
  }, [authReady, firebaseUser]);

  // 5. Real-time messages listener for active Firestore chat thread
  const activeThreadIsSeed =
    chats.find((c) => c.id === activeChatId)?.isSeed ?? true;

  useEffect(() => {
    if (!authReady || !firebaseUser || !activeChatId || activeThreadIsSeed) return;

    const path = `chats/${activeChatId}/messages`;
    const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(100));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const msgs: ChatMessage[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          const ms = timestampToMs(d.createdAt);
          return {
            id: docSnap.id,
            senderId: String(d.senderId || ''),
            text: String(d.text || ''),
            createdAtMs: ms,
            timestampLabel: formatTimeWib(ms),
            read: true,
          };
        });
        setChats((prev) =>
          prev.map((c) => (c.id === activeChatId ? { ...c, messages: msgs } : c))
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );
    return unsub;
  }, [authReady, firebaseUser, activeChatId, activeThreadIsSeed]);

  // Combined catalog: Firestore listings + local guest listings + curated seed listings
  const allListings = useMemo(() => {
    const map = new Map<string, Listing>();
    [...firestoreListings, ...localUserListings, ...SEED_LISTINGS].forEach((item) => {
      if (!map.has(item.id)) {
        map.set(item.id, item);
      }
    });
    return Array.from(map.values()).sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [firestoreListings, localUserListings]);

  const selectedListing = useMemo(
    () => allListings.find((item) => item.id === selectedListingId) || allListings[0],
    [allListings, selectedListingId]
  );

  const myListings = useMemo(
    () => allListings.filter((item) => item.sellerId === profile.uid),
    [allListings, profile.uid]
  );

  const favoriteListings = useMemo(
    () => allListings.filter((item) => favorites.has(item.id)),
    [allListings, favorites]
  );

  const unreadNotifCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  // Navigation helper
  const navigateTo = useCallback(
    (screen: AppScreen) => {
      if (screen !== activeScreen) {
        setPreviousScreen(activeScreen);
      }
      if (screen === 'profil') {
        setProfileSubView('main');
      }
      setActiveScreen(screen);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [activeScreen]
  );

  const handleSelectListing = useCallback(
    (listing: Listing) => {
      setSelectedListingId(listing.id);
      setPreviousScreen(activeScreen);
      setActiveScreen('detail');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [activeScreen]
  );

  const handleToggleFavorite = useCallback(
    async (listingId: string) => {
      const next = new Set(favorites);
      const willAdd = !next.has(listingId);
      if (willAdd) {
        next.add(listingId);
      } else {
        next.delete(listingId);
      }
      setFavorites(next);
      localStorage.setItem(LS_KEYS.favorites, JSON.stringify(Array.from(next)));
      showToast(willAdd ? 'Disimpan ke Favorit' : 'Dihapus dari Favorit');

      if (firebaseUser && firebaseUser.emailVerified) {
        const safeId = sanitizeId(listingId);
        const path = `users/${firebaseUser.uid}/favorites/${safeId}`;
        try {
          if (willAdd) {
            await setDoc(doc(db, 'users', firebaseUser.uid, 'favorites', safeId), {
              listingId: safeId,
              userId: firebaseUser.uid,
              createdAt: serverTimestamp(),
            });
          } else {
            await deleteDoc(doc(db, 'users', firebaseUser.uid, 'favorites', safeId));
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      }
    },
    [favorites, firebaseUser, showToast]
  );

  const handlePublishListing = useCallback(
    async (payload: NewListingPayload) => {
      const id = sanitizeId(`listing_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
      const newListing: Listing = {
        id,
        title: payload.title,
        category: payload.category,
        price: payload.price,
        priceNote: 'Nego tipis',
        condition: payload.condition,
        location: payload.location,
        description: payload.description,
        completeness: 'Sesuai foto',
        warrantyNote: 'Cek Fisik saat COD',
        images: payload.images,
        sellerId: profile.uid,
        sellerName: profile.name,
        sellerDepartment: profile.department,
        sellerAvatar: profile.photoUrl,
        sellerRating: 5.0,
        sellerTransactions: 1,
        status: 'available',
        viewsCount: 1,
        createdAtMs: Date.now(),
        uploadedLabel: 'Baru saja',
      };

      if (firebaseUser && firebaseUser.emailVerified) {
        const path = `listings/${id}`;
        try {
          await setDoc(doc(db, 'listings', id), {
            title: newListing.title,
            category: newListing.category,
            price: newListing.price,
            priceNote: newListing.priceNote,
            condition: newListing.condition,
            location: newListing.location,
            description: newListing.description,
            completeness: newListing.completeness,
            warrantyNote: newListing.warrantyNote,
            images: newListing.images,
            sellerId: firebaseUser.uid,
            sellerName: newListing.sellerName,
            sellerDepartment: newListing.sellerDepartment,
            sellerAvatar: newListing.sellerAvatar || '',
            sellerRating: 5.0,
            sellerTransactions: 1,
            status: 'available',
            viewsCount: 1,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      } else {
        const updatedLocal = [newListing, ...localUserListings];
        setLocalUserListings(updatedLocal);
        localStorage.setItem(LS_KEYS.listings, JSON.stringify(updatedLocal));
      }

      setSelectedListingId(id);
      setActiveScreen('detail');
      showToast('Barang berhasil dipublikasikan!');
    },
    [firebaseUser, localUserListings, profile, showToast]
  );

  const handleStartChat = useCallback(
    async (listing: Listing) => {
      const existing = chats.find((c) => c.listingId === listing.id);
      if (existing) {
        setActiveChatId(existing.id);
        setActiveScreen('chat');
        return;
      }

      const chatId = sanitizeId(`chat_${listing.id}_${profile.uid}`);
      const nowMs = Date.now();
      const firstText = `Halo kak ${listing.sellerName}, apakah "${listing.title}" masih tersedia?`;
      const newThread: ChatThread = {
        id: chatId,
        listingId: listing.id,
        listingTitle: listing.title,
        listingPrice: listing.price,
        listingImage: listing.images[0],
        listingStatus:
          listing.status === 'sold'
            ? 'Terjual'
            : listing.status === 'reserved'
              ? 'Dipesan'
              : 'Tersedia',
        buyerId: profile.uid,
        buyerName: profile.name,
        sellerId: listing.sellerId,
        sellerName: listing.sellerName,
        sellerDepartment: listing.sellerDepartment,
        sellerAvatar: listing.sellerAvatar,
        lastMessage: firstText,
        lastMessageAtMs: nowMs,
        dateLabel: `Hari Ini • ${formatTimeWib(nowMs)} WIB`,
        messages: [
          {
            id: `msg_${nowMs}`,
            senderId: profile.uid,
            text: firstText,
            timestampLabel: formatTimeWib(nowMs),
            createdAtMs: nowMs,
            read: true,
          },
        ],
        isSeed: !(firebaseUser && firebaseUser.emailVerified),
      };

      if (firebaseUser && firebaseUser.emailVerified) {
        const path = `chats/${chatId}`;
        try {
          await setDoc(doc(db, 'chats', chatId), {
            listingId: sanitizeId(listing.id),
            listingTitle: listing.title.slice(0, 120),
            listingPrice: listing.price,
            listingImage: (listing.images[0] || '').slice(0, 120000),
            listingStatus: newThread.listingStatus,
            buyerId: firebaseUser.uid,
            buyerName: profile.name.slice(0, 80),
            sellerId: sanitizeId(listing.sellerId),
            sellerName: listing.sellerName.slice(0, 80),
            sellerDepartment: listing.sellerDepartment.slice(0, 80),
            sellerAvatar: (listing.sellerAvatar || '').slice(0, 600),
            lastMessage: firstText,
            lastMessageAt: serverTimestamp(),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          const msgId = sanitizeId(`msg_${nowMs}`);
          await setDoc(doc(db, 'chats', chatId, 'messages', msgId), {
            senderId: firebaseUser.uid,
            text: firstText,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      }

      const nextChats = [newThread, ...chats];
      setChats(nextChats);
      localStorage.setItem(LS_KEYS.chats, JSON.stringify(nextChats));
      setActiveChatId(chatId);
      setActiveScreen('chat');
    },
    [chats, firebaseUser, profile]
  );

  const handleSendMessage = useCallback(
    async (threadId: string, text: string) => {
      const nowMs = Date.now();
      const msgId = sanitizeId(`msg_${nowMs}_${Math.random().toString(36).slice(2, 6)}`);
      const newMsg: ChatMessage = {
        id: msgId,
        senderId: profile.uid,
        text,
        timestampLabel: formatTimeWib(nowMs),
        createdAtMs: nowMs,
        read: true,
      };

      const targetThread = chats.find((c) => c.id === threadId);

      const updatedChats = chats.map((c) => {
        if (c.id !== threadId) return c;
        return {
          ...c,
          lastMessage: text,
          lastMessageAtMs: nowMs,
          messages: [...c.messages, newMsg],
        };
      });
      setChats(updatedChats);
      localStorage.setItem(LS_KEYS.chats, JSON.stringify(updatedChats));

      if (firebaseUser && firebaseUser.emailVerified && targetThread && !targetThread.isSeed) {
        const msgPath = `chats/${threadId}/messages/${msgId}`;
        try {
          await setDoc(doc(db, 'chats', threadId, 'messages', msgId), {
            senderId: firebaseUser.uid,
            text: text.slice(0, 1000),
            createdAt: serverTimestamp(),
          });
          await updateDoc(doc(db, 'chats', threadId), {
            lastMessage: text.slice(0, 500),
            lastMessageAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, msgPath);
        }
      }
    },
    [chats, firebaseUser, profile.uid]
  );

  const handleSubmitPurchaseOrder = useCallback(
    async (
      listing: Listing,
      meetupLocation: string,
      meetupTime: string,
      note: string
    ) => {
      const orderId = sanitizeId(`order_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
      const newOrder: PurchaseOrder = {
        id: orderId,
        listingId: listing.id,
        listingTitle: listing.title,
        listingPrice: listing.price,
        listingImage: listing.images[0],
        buyerId: profile.uid,
        buyerName: profile.name,
        sellerId: listing.sellerId,
        sellerName: listing.sellerName,
        meetupLocation,
        meetupTime,
        note,
        status: 'pending',
        createdAtMs: Date.now(),
      };

      if (firebaseUser && firebaseUser.emailVerified) {
        const path = `orders/${orderId}`;
        try {
          await setDoc(doc(db, 'orders', orderId), {
            listingId: sanitizeId(listing.id),
            listingTitle: listing.title.slice(0, 120),
            listingPrice: listing.price,
            listingImage: (listing.images[0] || '').slice(0, 120000),
            buyerId: firebaseUser.uid,
            buyerName: profile.name.slice(0, 80),
            sellerId: sanitizeId(listing.sellerId),
            sellerName: listing.sellerName.slice(0, 80),
            meetupLocation: meetupLocation.slice(0, 120),
            meetupTime: meetupTime.slice(0, 60),
            note: note.slice(0, 300),
            status: 'pending',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      }

      const nextOrders = [newOrder, ...orders];
      setOrders(nextOrders);
      localStorage.setItem(LS_KEYS.orders, JSON.stringify(nextOrders));
    },
    [firebaseUser, orders, profile.name, profile.uid]
  );

  const handleUpdateOrderStatus = useCallback(
    async (orderId: string, status: PurchaseOrder['status']) => {
      const nextOrders = orders.map((o) => (o.id === orderId ? { ...o, status } : o));
      setOrders(nextOrders);
      localStorage.setItem(LS_KEYS.orders, JSON.stringify(nextOrders));

      if (firebaseUser && firebaseUser.emailVerified && !orderId.startsWith('order-seed-')) {
        const path = `orders/${orderId}`;
        try {
          await updateDoc(doc(db, 'orders', orderId), {
            status,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }
      showToast(
        status === 'completed' ? 'Transaksi ditandai selesai!' : 'Pengajuan dibatalkan.'
      );
    },
    [firebaseUser, orders, showToast]
  );

  const handleMarkListingSold = useCallback(
    async (listingId: string) => {
      const nextLocal = localUserListings.map((l) =>
        l.id === listingId ? { ...l, status: 'sold' as const } : l
      );
      setLocalUserListings(nextLocal);
      localStorage.setItem(LS_KEYS.listings, JSON.stringify(nextLocal));

      if (firebaseUser && firebaseUser.emailVerified) {
        const isInFs = firestoreListings.some((l) => l.id === listingId);
        if (isInFs) {
          const path = `listings/${listingId}`;
          try {
            await updateDoc(doc(db, 'listings', listingId), {
              status: 'sold',
              updatedAt: serverTimestamp(),
            });
          } catch (err) {
            handleFirestoreError(err, OperationType.UPDATE, path);
          }
        }
      }
      showToast('Barang ditandai terjual.');
    },
    [firebaseUser, firestoreListings, localUserListings, showToast]
  );

  const handleDeleteListing = useCallback(
    async (listingId: string) => {
      const nextLocal = localUserListings.filter((l) => l.id !== listingId);
      setLocalUserListings(nextLocal);
      localStorage.setItem(LS_KEYS.listings, JSON.stringify(nextLocal));

      if (firebaseUser && firebaseUser.emailVerified) {
        const isInFs = firestoreListings.some((l) => l.id === listingId);
        if (isInFs) {
          const path = `listings/${listingId}`;
          try {
            await deleteDoc(doc(db, 'listings', listingId));
          } catch (err) {
            handleFirestoreError(err, OperationType.DELETE, path);
          }
        }
      }
      showToast('Barang dihapus.');
    },
    [firebaseUser, firestoreListings, localUserListings, showToast]
  );

  const handleUpdateProfile = useCallback(
    async (updates: Partial<UserProfile>) => {
      const nextProfile: UserProfile = { ...profile, ...updates };
      setProfile(nextProfile);
      localStorage.setItem(LS_KEYS.profile, JSON.stringify(nextProfile));

      if (firebaseUser && firebaseUser.emailVerified) {
        const path = `users/${firebaseUser.uid}`;
        try {
          await updateDoc(doc(db, 'users', firebaseUser.uid), {
            name: nextProfile.name.slice(0, 80),
            department: nextProfile.department.slice(0, 80),
            batch: (nextProfile.batch || '').slice(0, 16),
            whatsapp: (nextProfile.whatsapp || '').slice(0, 24),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }
      showToast('Profil tersimpan.');
    },
    [firebaseUser, profile, showToast]
  );

  const handleSignIn = useCallback(async () => {
    try {
      await signInWithGoogle();
      showToast('Berhasil masuk dengan akun Google!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal masuk dengan Google.');
    }
  }, [showToast]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOutAccount();
      showToast('Berhasil keluar akun.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal keluar akun.');
    }
  }, [showToast]);

  const handleNotificationClick = (notif: NotificationItem) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, unread: false } : n))
    );
    setShowNotifications(false);
    if (notif.targetScreen === 'chat' && notif.targetChatId) {
      setActiveChatId(notif.targetChatId);
      navigateTo('chat');
    } else if (notif.targetScreen === 'detail' && notif.targetListingId) {
      setSelectedListingId(notif.targetListingId);
      navigateTo('detail');
    } else if (notif.targetScreen === 'profil') {
      setActiveScreen('profil');
      setProfileSubView('keamanan');
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col">
      <DesktopTopBar
        activeScreen={activeScreen}
        onNavigate={navigateTo}
        unreadNotifCount={unreadNotifCount}
        onOpenNotifications={() => setShowNotifications(true)}
      />

      <main className="flex-1 w-full">
        {activeScreen === 'beranda' && (
          <HomeScreen
            listings={allListings}
            favorites={favorites}
            unreadNotifCount={unreadNotifCount}
            onToggleFavorite={handleToggleFavorite}
            onSelectListing={handleSelectListing}
            onSearchSubmit={(q) => {
              setSearchQuery(q);
              navigateTo('jelajahi');
            }}
            onSelectCategory={(cat) => {
              setSelectedCategory(cat);
              navigateTo('jelajahi');
            }}
            onSeeAll={() => {
              setSelectedCategory('Semua');
              setSearchQuery('');
              navigateTo('jelajahi');
            }}
            onOpenNotifications={() => setShowNotifications(true)}
          />
        )}

        {activeScreen === 'jelajahi' && (
          <ExploreScreen
            listings={allListings}
            favorites={favorites}
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            unreadNotifCount={unreadNotifCount}
            onSearchChange={setSearchQuery}
            onCategoryChange={setSelectedCategory}
            onToggleFavorite={handleToggleFavorite}
            onSelectListing={handleSelectListing}
            onBack={() => navigateTo('beranda')}
            onOpenNotifications={() => setShowNotifications(true)}
          />
        )}

        {activeScreen === 'detail' && selectedListing && (
          <DetailScreen
            listing={selectedListing}
            isFavorite={favorites.has(selectedListing.id)}
            onToggleFavorite={handleToggleFavorite}
            onBack={() =>
              navigateTo(previousScreen === 'detail' ? 'jelajahi' : previousScreen)
            }
            onStartChat={handleStartChat}
            onSubmitPurchaseOrder={handleSubmitPurchaseOrder}
          />
        )}

        {activeScreen === 'jual' && (
          <SellScreen
            onCancel={() =>
              navigateTo(previousScreen === 'jual' ? 'beranda' : previousScreen)
            }
            onPublish={handlePublishListing}
          />
        )}

        {activeScreen === 'chat' && (
          <ChatScreen
            threads={chats}
            activeThreadId={activeChatId}
            currentUserId={profile.uid}
            onSelectThread={setActiveChatId}
            onSendMessage={handleSendMessage}
            onOpenListingById={(listingId) => {
              const target = allListings.find((l) => l.id === listingId);
              if (target) {
                handleSelectListing(target);
              } else {
                navigateTo('jelajahi');
              }
            }}
          />
        )}

        {activeScreen === 'profil' && (
          <ProfileScreen
            profile={profile}
            isSignedIn={Boolean(firebaseUser)}
            myListings={myListings}
            favoriteListings={favoriteListings}
            orders={orders}
            favorites={favorites}
            subView={profileSubView}
            onSubViewChange={setProfileSubView}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onUpdateProfile={handleUpdateProfile}
            onToggleFavorite={handleToggleFavorite}
            onSelectListing={handleSelectListing}
            onMarkListingSold={handleMarkListingSold}
            onDeleteListing={handleDeleteListing}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onGoToSell={() => navigateTo('jual')}
          />
        )}
      </main>

      {/* BottomNavBar visible on Mobile for primary screens (hidden on Detail Barang which has its own sticky CTA bar) */}
      {activeScreen !== 'detail' && (
        <BottomNavBar
          activeScreen={activeScreen}
          onNavigate={navigateTo}
          unreadChatCount={1}
        />
      )}

      {/* Notifications Drawer / Modal */}
      {showNotifications && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end md:items-start md:justify-end md:p-6"
          onClick={() => setShowNotifications(false)}
        >
          <div
            className="w-full max-w-md bg-surface rounded-t-3xl md:rounded-2xl p-5 border border-surface-variant shadow-xl space-y-4 md:mt-14"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="md:hidden w-10 h-1.5 bg-outline-variant rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-bold text-on-surface">Notifikasi Kampus</h3>
              <button
                type="button"
                onClick={() => setShowNotifications(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-outline hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="divide-y divide-surface-container">
              {notifications.map((notif) => (
                <button
                  key={notif.id}
                  type="button"
                  onClick={() => handleNotificationClick(notif)}
                  className="w-full py-3 flex items-start gap-3 text-left hover:bg-surface-container-low rounded-xl px-2 transition-colors cursor-pointer"
                >
                  <div
                    className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                      notif.unread ? 'bg-primary-container' : 'bg-outline-variant'
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-on-surface">{notif.title}</p>
                    <p className="text-[12px] text-secondary mt-0.5 line-clamp-2">
                      {notif.description}
                    </p>
                    <p className="text-[11px] text-outline mt-1">{notif.timeLabel}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-inverse-surface text-inverse-on-surface text-[13px] font-medium shadow-lg whitespace-nowrap">
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <KampusReuseApp />
    </ErrorBoundary>
  );
}

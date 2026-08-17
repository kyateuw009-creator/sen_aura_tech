import { UserDTO, QuoteRequestDTO, BookingDTO, CartItemDTO, OrderDTO, TicketDTO, UserRole } from "../shared/contracts/types";
import { SEED_PROS, SEED_PRODUCTS, SEED_COURSES, SEED_SERVICES } from "./seed-data";
import { eventBus, EVENTS } from "../shared/events/event-bus";
import {
  saveQuoteToFirestore,
  subscribeQuotesFromFirestore,
  saveBookingToFirestore,
  subscribeBookingsFromFirestore,
  saveOrderToFirestore,
  subscribeOrdersFromFirestore,
  saveTicketToFirestore
} from "../lib/firestore-service";

class Store {
  isLoggedIn: boolean = false;

  currentUser: UserDTO = {
    id: "guest",
    fullName: "Visiteur / Invité",
    email: "invite@senauratech.sn",
    phone: "+221",
    role: "CLIENT",
    region: "Dakar",
    verified: false,
    createdAt: new Date().toISOString(),
  };

  quotes: QuoteRequestDTO[] = [];
  bookings: BookingDTO[] = [];
  orders: OrderDTO[] = [];
  cart: CartItemDTO[] = [];
  enrolledCourseIds: string[] = [];
  tickets: TicketDTO[] = [];
  products: any[] = [];
  courses: any[] = [];
  providers: any[] = [];

  constructor() {
    // 1. Initialiser le chargement depuis Neon DB & Firestore
    this.initDatabaseSync();
  }

  private async initDatabaseSync() {
    // Synchronisation Neon PostgreSQL
    try {
      const [quotesRes, bookingsRes, ordersRes, productsRes, coursesRes, providersRes] = await Promise.all([
        fetch("/api/db/quotes").then((r) => r.json()).catch(() => ({ quotes: [] })),
        fetch("/api/db/bookings").then((r) => r.json()).catch(() => ({ bookings: [] })),
        fetch("/api/db/orders").then((r) => r.json()).catch(() => ({ orders: [] })),
        fetch("/api/db/products").then((r) => r.json()).catch(() => ({ products: [] })),
        fetch("/api/db/courses").then((r) => r.json()).catch(() => ({ courses: [] })),
        fetch("/api/db/providers").then((r) => r.json()).catch(() => ({ providers: [] })),
      ]);

      if (quotesRes?.quotes && quotesRes.quotes.length > 0) {
        this.quotes = quotesRes.quotes;
      }
      if (bookingsRes?.bookings && bookingsRes.bookings.length > 0) {
        this.bookings = bookingsRes.bookings;
      }
      if (ordersRes?.orders && ordersRes.orders.length > 0) {
        this.orders = ordersRes.orders;
      }
      if (productsRes?.products && productsRes.products.length > 0) {
        this.products = productsRes.products;
      }
      if (coursesRes?.courses && coursesRes.courses.length > 0) {
        this.courses = coursesRes.courses;
      }
      if (providersRes?.providers && providersRes.providers.length > 0) {
        this.providers = providersRes.providers;
      }
    } catch (e) {
      console.info("Neon fetch initialization fallback");
    }

    // 2. Real-time Firebase Firestore Sync
    subscribeQuotesFromFirestore((updatedQuotes) => {
      const existingIds = new Set(this.quotes.map((q) => q.id));
      const newQuotes = updatedQuotes.filter((q) => !existingIds.has(q.id));
      if (newQuotes.length > 0) {
        this.quotes = [...newQuotes, ...this.quotes];
      }
    });

    subscribeBookingsFromFirestore((updatedBookings) => {
      const existingIds = new Set(this.bookings.map((b) => b.id));
      const newBookings = updatedBookings.filter((b) => !existingIds.has(b.id));
      if (newBookings.length > 0) {
        this.bookings = [...newBookings, ...this.bookings];
      }
    });

    subscribeOrdersFromFirestore((updatedOrders) => {
      const existingIds = new Set(this.orders.map((o) => o.id));
      const newOrders = updatedOrders.filter((o) => !existingIds.has(o.id));
      if (newOrders.length > 0) {
        this.orders = [...newOrders, ...this.orders];
      }
    });
  }

  async loginWithPhone(
    phone: string,
    fullName: string,
    role: UserRole,
    region: string,
    pin: string = "1234",
    proStatus?: any,
    trialExpiresAt?: string,
    proApproved?: boolean
  ) {
    const isPro = role === "PROFESSIONAL" || role === "FORMATEUR" || role === "VENDEUR";
    const initialProStatus = proStatus || (isPro ? "EN_ATTENTE" : undefined);
    const initialApproved = proApproved !== undefined ? proApproved : !isPro;

    const user: UserDTO = {
      id: `user-${Date.now().toString().slice(-4)}`,
      fullName: fullName || "Utilisateur SEN AURA",
      email: `${fullName.toLowerCase().replace(/\s+/g, ".")}@senauratech.sn`,
      phone: phone.startsWith("+221") ? phone : `+221 ${phone}`,
      role: role || "CLIENT",
      region: region || "Dakar",
      verified: true,
      proStatus: initialProStatus,
      proApproved: initialApproved,
      trialExpiresAt: trialExpiresAt,
      proFreeTrialActive: initialProStatus === "ESSAI_GRATUIT",
      createdAt: new Date().toISOString(),
    };
    this.currentUser = user;
    this.isLoggedIn = true;

    // Sync to Neon PostgreSQL
    try {
      fetch("/api/db/users/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user, pin }),
      }).catch(() => null);
    } catch {}

    eventBus.publish(EVENTS.ROLE_CHANGED, role);
  }

  isProFreeTrialActive(): boolean {
    if (!this.currentUser.trialExpiresAt) return false;
    return new Date(this.currentUser.trialExpiresAt).getTime() > Date.now();
  }

  activateProFreeTrial() {
    const expDate = new Date();
    expDate.setDate(expDate.getDate() + 30);
    this.currentUser = {
      ...this.currentUser,
      proStatus: "ESSAI_GRATUIT",
      proApproved: true,
      proFreeTrialActive: true,
      trialExpiresAt: expDate.toISOString(),
    };
    eventBus.publish(EVENTS.ROLE_CHANGED, this.currentUser.role);
  }

  validateProAccount(_userId?: string) {
    this.currentUser = {
      ...this.currentUser,
      proStatus: "ACTIF_ABONNE",
      proApproved: true,
    };
    eventBus.publish(EVENTS.ROLE_CHANGED, this.currentUser.role);
    eventBus.publish("USER_STATUS_CHANGED", { status: "ACTIVE", userId: _userId });
  }

  setProAccountStatus(status: "ACTIVE" | "PENDING", _userId?: string) {
    if (status === "ACTIVE") {
      this.currentUser = {
        ...this.currentUser,
        proStatus: "ACTIF_ABONNE",
        proApproved: true,
      };
    } else {
      this.currentUser = {
        ...this.currentUser,
        proStatus: "EN_ATTENTE",
        proApproved: false,
        proFreeTrialActive: false,
      };
    }
    eventBus.publish(EVENTS.ROLE_CHANGED, this.currentUser.role);
    eventBus.publish("USER_STATUS_CHANGED", { status, userId: _userId });
  }

  switchRole(role: UserRole) {
    this.currentUser = {
      ...this.currentUser,
      role: role,
    };
    this.isLoggedIn = true;
    eventBus.publish(EVENTS.ROLE_CHANGED, role);
  }

  logout() {
    this.isLoggedIn = false;
    this.currentUser = {
      id: "guest",
      fullName: "Visiteur / Invité",
      email: "invite@senauratech.sn",
      phone: "+221",
      role: "CLIENT",
      region: "Dakar",
      verified: false,
      createdAt: new Date().toISOString(),
    };
    eventBus.publish(EVENTS.ROLE_CHANGED, "CLIENT");
  }

  // Devis & Projets
  addQuote(quote: QuoteRequestDTO) {
    this.quotes.unshift(quote);
    saveQuoteToFirestore(quote);

    // Save to Neon PostgreSQL
    fetch("/api/db/quotes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(quote),
    }).catch((e) => console.error("Neon quote post error:", e));

    eventBus.publish(EVENTS.QUOTE_CREATED, quote);
  }

  // Réservations & Interventions Pro
  addBooking(booking: BookingDTO) {
    this.bookings.unshift(booking);
    saveBookingToFirestore(booking);

    // Save to Neon PostgreSQL
    fetch("/api/db/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(booking),
    }).catch((e) => console.error("Neon booking post error:", e));

    eventBus.publish(EVENTS.PRO_BOOKED, booking);
  }

  // Panier & Commandes
  addToCart(product: typeof SEED_PRODUCTS[0], quantity = 1) {
    const existing = this.cart.find((item) => item.product.id === product.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.cart.push({ product, quantity });
    }
    eventBus.publish(EVENTS.PRODUCT_ADDED_TO_CART, { product, quantity });
  }

  removeFromCart(productId: string) {
    this.cart = this.cart.filter((item) => item.product.id !== productId);
    eventBus.publish(EVENTS.PRODUCT_ADDED_TO_CART, { productId });
  }

  clearCart() {
    this.cart = [];
    eventBus.publish(EVENTS.PRODUCT_ADDED_TO_CART, { cleared: true });
  }

  getCartTotalFCFA(): number {
    return this.cart.reduce((sum, item) => sum + item.product.priceFCFA * item.quantity, 0);
  }

  placeOrder(order: OrderDTO) {
    this.orders.unshift(order);
    saveOrderToFirestore(order);

    // Save to Neon PostgreSQL
    fetch("/api/db/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order),
    }).catch((e) => console.error("Neon order post error:", e));

    this.clearCart();
    eventBus.publish(EVENTS.ORDER_COMPLETED, order);
  }

  enrollCourse(courseId: string) {
    if (!this.enrolledCourseIds.includes(courseId)) {
      this.enrolledCourseIds.push(courseId);
      eventBus.publish(EVENTS.COURSE_ENROLLED, courseId);
    }
  }

  createTicket(ticket: TicketDTO) {
    this.tickets.unshift(ticket);
    saveTicketToFirestore(ticket);
    eventBus.publish(EVENTS.TICKET_CREATED, ticket);
  }
}

export const store = new Store();

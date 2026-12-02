export const SERVICE_CATEGORIES = [
  "Haircut & Styling",
  "Hair Coloring",
  "Hair Treatment",
  "Facial & Skincare",
  "Makeup",
  "Manicure & Pedicure",
  "Spa & Massage",
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export const TIME_SLOTS = [
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
  "06:00 PM",
] as const;

export interface UserProfile {
  id: string;
  _id?: string;
  name: string;
  email: string;
  image: string;
  role: "customer" | "admin";
  isBlocked: boolean;
  phone?: string;
  createdAt?: string;
  totalAppointments?: number;
}

export interface SalonService {
  _id: string;
  serviceName: string;
  category: string;
  description: string;
  price: number;
  duration: number;
  image: string;
  status: "active" | "inactive";
  createdAt: string;
}

export interface CategorySummary {
  name: string;
  count: number;
}

export interface Appointment {
  _id: string;
  serviceId:
    | string
    | {
        _id: string;
        serviceName: string;
        category: string;
        image: string;
        duration: number;
        price?: number;
        status?: "active" | "inactive";
      };
  customerId:
    | string
    | {
        _id: string;
        name: string;
        email: string;
        image?: string;
        phone?: string;
        isBlocked?: boolean;
      };
  appointmentDate: string;
  timeSlot: string;
  message: string;
  servicePrice: number;
  paymentStatus: "unpaid" | "paid";
  status: "pending" | "confirmed" | "cancelled";
  createdAt: string;
}

export interface Transaction {
  _id: string;
  appointmentId:
    | string
    | {
        _id: string;
        appointmentDate: string;
        timeSlot: string;
        status: string;
        paymentStatus: string;
        serviceId?: {
          _id: string;
          serviceName: string;
          category: string;
          image?: string;
          duration?: number;
        };
      };
  customerId:
    | string
    | {
        _id: string;
        name: string;
        email: string;
        image?: string;
      };
  amount: number;
  currency: string;
  stripeSessionId: string;
  status: "paid" | "failed";
  createdAt: string;
}

export interface CustomerDashboardStats {
  totalAppointments: number;
  pendingAppointments: number;
  confirmedAppointments: number;
  cancelledAppointments: number;
  recentAppointments: Appointment[];
}

export interface AdminDashboardStats {
  totalCustomers: number;
  totalActiveServices: number;
  totalAppointments: number;
  pendingAppointments: number;
  confirmedAppointments: number;
  totalSuccessfulPayments: number;
  totalRevenue: number;
  recentAppointments: Appointment[];
}

export interface Client {
  id: string;
  clientId: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  firstVisit: Date | null,
  lastVisit: Date | null,
  isBanned: boolean,
  notes: string | null,
  daysSinceLastVisit: number | null
}

export interface BanDetails {
  reason: string;
  createdAtUtc: string;
  bannedUntilUtc: string;
}

export interface ClientAppointment {
  id: string;
  salonId: string;
  treatmentId: string;
  staffId: string;
  agendaId: string;
  userId: string;
  startDate: string;
  duration: number;
  price: number;
  userComment: string;
  paid: boolean;
  giftCard: boolean;
  wasDeal: boolean;
  clientNoShow: boolean;
}

export interface ExtendedClient {
  id: string;
  clientId: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  firstVisit: string;
  lastVisit: string;
  isBanned: boolean;
  notes: string;
  daysSinceLastVisit: number;
  loyaltyPoints: number;
  ban: BanDetails | null;
  appointments: ClientAppointment[];
}

export interface AttentionItem {
  id: string;
  salonClientId: string;
  description: string;
  priority: string;
  done: boolean;
  deadlineUtc?: string | Date;
}

export interface AttentionItemRequest {
  description: string;
  priority: "Low" | "Medium" | "High";
  deadlineUtc?: string | Date;
  done?: boolean;
}

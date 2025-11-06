import { OpeningHoursData } from "./openingHours";

export interface AgendaData {
  id: string;
  staffId: string;
  workingHours: OpeningHoursData[];
  appointments: AppointmentData[];
}

export interface AppointmentData {
  id: string;
  createdDate?: string;
  salonId?: string;
  treatmentId: string;
  treatmentName: string;
  staffId: string;
  staffName: string;
  agendaId?: string;
  clientId?: string;
  clientName?: string;
  clientPhone?: string;
  startDate: string;
  duration: number;
  durationInMinutes: number;
  price: number;
  userComment?: string;
  paid: boolean;
  giftCard: boolean;
  wasDeal: boolean;
  clientNoShow: boolean;
}

export interface DealData extends AppointmentData {
  discount: number;
  expiryDate?: string;
}

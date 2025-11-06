import { OpeningHoursData } from "./openingHours";
import { StaffData } from "./staff";
import { TreatmentData } from "./treatment";

export interface OwnedSalonData {
  id: string;
  name: string;
  openingHours: OpeningHoursData[];
  averageRating: number;
  staff: StaffData[];
}

export interface GeneralSalonData {
  name: string;
  description: string;
  address: string;
  postalCode: string;
  city: string;
  stateOrProvince: string;
  country: string;
  longitude: string;
  latitude: string;
}

export interface DetailedSalonData {
  id: string;
  name: string;
  description: string;
  phoneNumber: string;
  email: string;
  claimedDealCount: number;
  location: LocationData;
  openingHours: OpeningHoursData[];
  averageRating: number;
  policies: PoliciesData;
  socials: SocialsData;
  treatments: TreatmentData[];
  staff: StaffData[];
}

export interface UpdateSalonRequest {
  hasSubscriptions: boolean;
  name: string;
  description: string;
  phoneNumber: string;
  email: string;
  address: string;
  city: string;
  stateOrProvince: string;
  postalCode: string;
  country: string;
  latitude: number;
  longitude: number;
  openingHours: OpeningHoursData[];
  policies: PoliciesData;
  socials: SocialsData;
}

export interface SalonContactData {
  email: string;
  phoneNumber: string;
  socials: SocialsData;
}

export interface LocationData {
  address: string;
  city: string;
  stateOrProvince: string;
  postalCode: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface PoliciesData {
  privacyPolicy: string;
  termsAndConditions: string;
  returnAndRefund: string;
  shipping: string;
  contactInformation: string;
  legalNotice: string;
  salonRules: string;
}

export interface SocialsData {
  facebook: string | null;
  instagram: string | null;
  tikTok: string | null;
  twitter: string | null;
}

export interface ReviewData {
  id: string;
  createdDate: string;
  clientId: string;
  rating: number;
  comment?: string;
  clientFullName: string;
}

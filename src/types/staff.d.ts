export interface StaffData {
  id: string;
  name: string;
  imageUrl: string | null;
  color: string;
  treatments: StaffTreatmentsData[];
}

export interface StaffRequest {
  name: string;
  treatmentIds: string[];
  imageUrl?: string | null;
  color?: string;
}

export interface StaffTreatmentsData {
  id: string;
  name: string;
  price: number;
  duration: number;
  categoryKey: string;
  subcategory: string;
}
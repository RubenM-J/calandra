export interface TreatmentData {
  id: string;
  salonId: string;
  categoryId: string;
  categoryKey: string | null;
  name: string;
  price: number;
  duration: number;
  isActive: boolean;
  advancePayment: number;
  description: string;
  subcategory: string;
  defaultContractLocale: string;
  metadataJson: string;
}
export interface CategoryData {
  key: string;
  name: string;
}


export interface ProductVariantUsed {
  appointmentReportId?: string;
  productVariantId: string;
  productVariantName?: string;
  productVariantPrice?: number;
  quantity?: number;
  amountUsed?: number;
}

export interface Report {
  id: string;
  appointmentId: string;
  appointmentDate: string;
  clientName: string;
  staffName: string;
  treatmentName: string;
  appointmentPrice: number;
  productsNeeded: string | ProductVariantUsed | ProductVariantUsed[]; // Allow multiple types
  clientGoal: string;
  notes: string;
  imageUrls: string;
  createdDate: string;
}

export interface ReportRequest {
  productVariantsUsed: ProductVariantUsed[];
  clientGoal: string;
  notes: string;
}
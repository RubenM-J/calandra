import React, { useState } from "react";
import { Report, ReportRequest } from "../../types/report";
import ProductPicker from "../ui/prompt/ProductPicker";
import CreateForm from "../ui/forms/CreateForm";
import {
  DocumentTextIcon,
  CalendarDaysIcon,
  UserIcon,
  CurrencyEuroIcon,
  ClockIcon,
  TagIcon,
  BeakerIcon,
} from "@heroicons/react/24/outline";
import CancelButton from "../ui/buttons/CancelButton";
import SaveButton from "../ui/buttons/SaveButton";
import ChangeSelectedProducts from "../ui/elements/ChangeSelectedProducts";
import dayjs from "dayjs";
import Info from "../ui/elements/Info";

interface ReportDetailsModalProps {
  report: Report;
  onClose: () => void;
  onReportSave: (reportId: string, request: ReportRequest) => void;
}

const ReportDetailsModal: React.FC<ReportDetailsModalProps> = ({
  report,
  onClose,
  onReportSave,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedClientGoal, setEditedClientGoal] = useState(
    report?.clientGoal || ""
  );
  const [editedNotes, setEditedNotes] = useState(report?.notes || "");
  const [editedProductsNeeded, setEditedProductsNeeded] = useState(
    report?.productsNeeded || []
  );
  const [isProductPickerOpen, setIsProductPickerOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const formatDate = (dateString: string) => {
    return dayjs(dateString).format("dddd, MMMM D, YYYY");
  };

  const formatCreatedDate = (dateString: string) => {
    return dayjs(dateString).format("MMM D, YYYY, HH:mm");
  };

  const handleEditToggle = () => {
    if (isEditing) {
      setEditedClientGoal(report?.clientGoal || "");
      setEditedNotes(report?.notes || "");
      setEditedProductsNeeded(report?.productsNeeded || []);
    }
    setIsEditing(!isEditing);
  };

  const handleSaveReport = () => {
    setIsSaving(true);
    const requestData: ReportRequest = {
      productVariantsUsed: Array.isArray(editedProductsNeeded)
        ? editedProductsNeeded.map((product: any) => ({
            productVariantId: product.id || product.productVariantId,
            amountUsed: product.quantity || product.amountUsed || 1,
          }))
        : [],
      clientGoal: editedClientGoal,
      notes: editedNotes,
    };

    onReportSave(report.id, requestData);
    setIsEditing(false);
  };

  const handleProductsChange = (selectedProducts: any[]) => {
    setEditedProductsNeeded(selectedProducts);
    setIsProductPickerOpen(false);
  };

  const renderProducts = () => {
    if (
      !report.productsNeeded ||
      (Array.isArray(report.productsNeeded) &&
        report.productsNeeded.length === 0)
    ) {
      return (
        <Info icon={<BeakerIcon className="h-8 w-8 text-gray-400" />} message={"No products used in this treatment"} />
      );
    }

    if (Array.isArray(report.productsNeeded)) {
      return (
        <div className="space-y-2">
          {report.productsNeeded.map((product: any, index: number) => {
            const name =
              product.displayName ||
              product.productVariantName ||
              product.name ||
              "Unknown Product";
            const quantity = product.quantity || product.amountUsed || 1;
            return (
              <div
                key={product.id || index}
                className="bg-gray-50 rounded-lg p-3"
              >
                <div className="font-medium text-gray-900">{name}</div>
                <div className="flex justify-between items-center mt-1">
                  <div className="text-sm text-gray-600">
                    Quantity: {quantity}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    const product = report.productsNeeded as any;
    const name =
      product.displayName ||
      product.productVariantName ||
      product.name ||
      "Unknown Product";
    const quantity = product.quantity || product.amountUsed || 1;
    const price = product.price || 0;
    return (
      <div className="bg-gray-50 rounded-lg p-3">
        <div className="font-medium text-gray-900">{name}</div>
        <div className="flex justify-between items-center mt-1">
          <div className="text-sm text-gray-600">Quantity: {quantity}</div>
          {price > 0 && (
            <div className="text-sm font-medium text-gray-600">
              €{(price * quantity).toFixed(2)}
            </div>
          )}
        </div>
        {product.id && (
          <div className="text-xs text-gray-500 mt-1">ID: {product.id}</div>
        )}
      </div>
    );
  };

  const renderEditedProducts = () => {
    if (
      !editedProductsNeeded ||
      (Array.isArray(editedProductsNeeded) && editedProductsNeeded.length === 0)
    ) {
      return (
        <ChangeSelectedProducts
          selectedProducts={[]}
          onChangeClick={() => setIsProductPickerOpen(true)}
        />
      );
    }

    return (
      <ChangeSelectedProducts
        selectedProducts={Array.isArray(editedProductsNeeded) 
          ? editedProductsNeeded.map((product: any) => ({
              id: product.id || product.productVariantId,
              productBaseId: product.productBaseId || product.id || product.productVariantId,
              displayName: product.displayName || product.productVariantName || product.name || 'Unknown Product',
              price: product.price || 0,
              stock: product.stock || 0,
              lowStockThreshold: product.lowStockThreshold || 0,
              purchasableByClients: product.purchasableByClients || false,
              attributes: product.attributes || null,
              quantity: product.quantity || product.amountUsed || 1
            }))
          : (typeof editedProductsNeeded === 'object' && editedProductsNeeded !== null) ? [{
              id: (editedProductsNeeded as any).id || (editedProductsNeeded as any).productVariantId,
              productBaseId: (editedProductsNeeded as any).productBaseId || (editedProductsNeeded as any).id || (editedProductsNeeded as any).productVariantId,
              displayName: (editedProductsNeeded as any).displayName || (editedProductsNeeded as any).productVariantName || (editedProductsNeeded as any).name || 'Unknown Product',
              price: (editedProductsNeeded as any).price || 0,
              stock: (editedProductsNeeded as any).stock || 0,
              lowStockThreshold: (editedProductsNeeded as any).lowStockThreshold || 0,
              purchasableByClients: (editedProductsNeeded as any).purchasableByClients || false,
              attributes: (editedProductsNeeded as any).attributes || null,
              quantity: (editedProductsNeeded as any).quantity || (editedProductsNeeded as any).amountUsed || 1
            }] : []
        }
        onChangeClick={() => setIsProductPickerOpen(true)}
      />
    );
  };

  return (
    <>
      <CreateForm
        open={true}
        onClose={onClose}
        title={report.treatmentName}
        subtitle={isEditing ? "Editing Report" : "Treatment Report Details"}
        icon={<DocumentTextIcon />}
        maxWidth="max-w-4xl"
        onEdit={handleEditToggle}
      >
        <ProductPicker
          open={isProductPickerOpen}
          onClose={() => setIsProductPickerOpen(false)}
          onSelectProducts={handleProductsChange}
          allowMultiple={true}
          initialSelectedProducts={
            Array.isArray(editedProductsNeeded)
              ? editedProductsNeeded.map((product: any) => ({
                  id: product.id || product.productVariantId,
                  productBaseId:
                    product.productBaseId ||
                    product.id ||
                    product.productVariantId,
                  displayName:
                    product.displayName ||
                    product.productVariantName ||
                    product.name,
                  price: product.price || 0,
                  stock: product.stock || 0,
                  lowStockThreshold: product.lowStockThreshold || 0,
                  purchasableByClients: product.purchasableByClients || false,
                  attributes: product.attributes || null,
                  quantity: product.quantity || product.amountUsed || 1,
                }))
              : []
          }
        />
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <CalendarDaysIcon className="h-4 w-4" />
                  Appointment Date
                </label>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="font-medium text-gray-900">
                    {formatDate(report.appointmentDate)}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <UserIcon className="h-4 w-4" />
                  Client
                </label>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="font-medium text-gray-900">
                    {report.clientName}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <UserIcon className="h-4 w-4" />
                  Staff Member
                </label>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="font-medium text-gray-900">
                    {report.staffName}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <CurrencyEuroIcon className="h-4 w-4" />
                  Appointment Price
                </label>
                <div className="p-3 bg-cal-orange/10 rounded-lg">
                  <div className="font-bold text-cal-orange">
                    €{report.appointmentPrice.toFixed(2)}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <ClockIcon className="h-4 w-4" />
                  Report Created
                </label>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="font-medium text-gray-900">
                    {formatCreatedDate(report.createdDate)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <TagIcon className="h-4 w-4" />
              Goal
            </label>
            {isEditing ? (
              <textarea
                value={editedClientGoal}
                onChange={(e) => setEditedClientGoal(e.target.value)}
                className="w-full p-4 border border-blue-200 rounded-lg resize-none focus:ring-2 focus:ring-cal-orange/50 focus:border-cal-orange transition-colors bg-blue-50"
                rows={3}
                placeholder="Describe the client's goal for this treatment..."
              />
            ) : (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-gray-700 leading-relaxed">
                  {report.clientGoal || "No client goal specified"}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <DocumentTextIcon className="h-4 w-4" />
              Notes
            </label>
            {isEditing ? (
              <textarea
                value={editedNotes}
                onChange={(e) => setEditedNotes(e.target.value)}
                className="w-full p-4 border border-green-200 rounded-lg resize-none focus:ring-2 focus:ring-cal-orange/50 focus:border-cal-orange transition-colors bg-green-50"
                rows={4}
                placeholder="Add notes about the treatment..."
              />
            ) : (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-gray-700 leading-relaxed">
                  {report.notes || "No treatment notes added"}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <BeakerIcon className="h-4 w-4" />
              Products Used
            </label>
            <div className="space-y-2">
              {isEditing ? renderEditedProducts() : renderProducts()}
            </div>
          </div>

          {isEditing && (
            <div className="pt-6 border-t border-gray-200">
              <div className="flex justify-end space-x-3">
                <CancelButton onClick={handleEditToggle} />
                <SaveButton
                  onClick={handleSaveReport}
                  disabled={isSaving}
                  isSaving={isSaving}
                  icon={<DocumentTextIcon className="h-4 w-4" />}
                />
              </div>
            </div>
          )}
        </div>
      </CreateForm>
    </>
  );
};

export default ReportDetailsModal;

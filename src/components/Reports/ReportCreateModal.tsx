import React, { useState } from "react";
import CreateForm from "../ui/forms/CreateForm";
import FormTextarea from "../ui/elements/FormTextarea";
import FormWrapper from "../ui/wrappers/FormWrapper";
import ButtonWrapper from "../ui/wrappers/ButtonWrapper";
import AppointmentPicker from "../ui/prompt/AppointmentPicker";
import SelectButton from "../ui/buttons/SelectButton";
import SubmitButton from "../ui/buttons/SubmitButton";
import { AppointmentData } from "../../types/agenda";
import {
  DocumentTextIcon,
  CalendarIcon,
  TagIcon,
  BeakerIcon,
} from "@heroicons/react/24/outline";
import { SelectedProductVariant } from "../../types/product";
import ProductPicker from "../ui/prompt/ProductPicker";
import CancelButton from "../ui/buttons/CancelButton";
import { useLanguage } from "../../hooks/useTranslation";
import ChangeSelectedAppointment from "../ui/elements/ChangeSelectedAppointment";
import InputLabel from "../ui/labels/InputLabel";

interface ReportCreateModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ReportCreateData) => void;
}

interface ReportCreateData {
  appointmentId: string;
  clientGoal: string;
  notes: string;
  productVariantsUsed: {
    productVariantId: string;
    amountUsed: number;
  }[];
}

const ReportCreateModal: React.FC<ReportCreateModalProps> = ({ open, onClose, onSubmit }) => {
  const [appointmentId, setAppointmentId] = useState("");
  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentData | null>(null);
  const [selectedProductVariants, setSelectedProductVariants] = useState<SelectedProductVariant[]>([]);
  const [clientGoal, setClientGoal] = useState("");
  const [notes, setNotes] = useState("");
  const [appointmentOpen, setAppointmentOpen] = useState(false);
  const [productOpen, setProductOpen] = useState(false);
  const { t } = useLanguage();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const productVariantsUsed = selectedProductVariants.map(product => ({
      productVariantId: product.id,
      amountUsed: product.quantity
    }));

    const reportData: ReportCreateData = {
      appointmentId,
      clientGoal,
      notes,
      productVariantsUsed
    };

    onSubmit(reportData);
    setAppointmentId("");
    setSelectedAppointment(null);
    setSelectedProductVariants([]);
    setClientGoal("");
    setNotes("");
  }

    function handleAppointmentSelection(appointment: AppointmentData): void {
        setSelectedAppointment(appointment);
        setAppointmentId(appointment.id);
        setAppointmentOpen(false);
    }

    function handleProductSelection(products: SelectedProductVariant[]): void {
        setSelectedProductVariants(products);
        setProductOpen(false);
    }

    return (
        <CreateForm
            open={open}
            onClose={onClose}
            title={t("new_report")}
            subtitle={t("create_detailed_report")}
            icon={<DocumentTextIcon />}
            maxWidth="max-w-2xl"
        >
            <AppointmentPicker
                open={appointmentOpen}
                onClose={() => setAppointmentOpen(false)}
                onSelectAppointment={handleAppointmentSelection}
            />
            <ProductPicker
                open={productOpen}
                onClose={() => setProductOpen(false)}
                onSelectProducts={handleProductSelection}
                allowMultiple={true}
                initialSelectedProducts={selectedProductVariants}
                />
            <FormWrapper onSubmit={handleSubmit}>
                <div className="space-y-2">
                    <InputLabel 
                        text={t("appointment")}
                        icon={<CalendarIcon />}
                    />
                    {!selectedAppointment ? (
                        <SelectButton
                            onClick={() => setAppointmentOpen(true)}
                            text={t("select_appointment")}
                            icon={<CalendarIcon />}
                        />
                    ) : (
                        <ChangeSelectedAppointment
                            selectedAppointment={selectedAppointment}
                            onChangeClick={() => setAppointmentOpen(true)}
                        />
                    )}
                </div>
                <FormTextarea
                    label={t("client_goal")}
                    icon={<TagIcon />}
                    value={clientGoal}
                    onChange={setClientGoal}
                    placeholder={t("client_goal_placeholder")}
                    rows={3}
                    required={true}
                />
                <FormTextarea
                    label={t("treatment_notes")}
                    icon={<DocumentTextIcon />}
                    value={notes}
                    onChange={setNotes}
                    placeholder={t("treatment_notes_placeholder")}
                    rows={4}
                />
                <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                    <InputLabel 
                        text={t("products_used_optional")}
                        icon={<BeakerIcon />}
                        className="font-semibold"
                    />
                    {!selectedProductVariants || selectedProductVariants.length === 0 ? (
                        <SelectButton
                            onClick={() => setProductOpen(true)}
                            text={t("select_products")}
                            icon={<BeakerIcon />}
                        />
                    ) : (
                        <div className="p-4 border border-gray-200 rounded-xl bg-gray-50">
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="space-y-2">
                                        {selectedProductVariants.map((product: SelectedProductVariant, index: number) => (
                                            <div key={product.id || index}>
                                                <div className="font-medium text-gray-900">
                                                    {product.displayName}
                                                </div>
                                                <div className="text-sm text-gray-600">
                                                    {t("quantity")}: {product.quantity}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    className="text-cal-orange hover:text-cal-orange-700 font-medium text-sm"
                                    onClick={() => setProductOpen(true)}
                                >
                                    {t("change")}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
                <ButtonWrapper>
                    <CancelButton onClick={onClose} />
                    <SubmitButton
                        disabled={!selectedAppointment || !clientGoal}
                        text={t("create_report")}
                    />
                </ButtonWrapper>
            </FormWrapper>
        </CreateForm>
    );
};

export default ReportCreateModal;
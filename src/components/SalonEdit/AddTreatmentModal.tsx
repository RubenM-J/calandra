import React, { useState } from "react";
import CreateForm from "../ui/forms/CreateForm";
import { useLanguage } from "../../hooks/useTranslation";
import FormWrapper from "../ui/wrappers/FormWrapper";
import ButtonWrapper from "../ui/wrappers/ButtonWrapper";
import SubmitButton from "../ui/buttons/SubmitButton";
import CancelButton from "../ui/buttons/CancelButton";
import InputText from "../ui/forms/inputs/InputText";
import InputDropdown from "../ui/forms/inputs/InputDropdown";
import InputTextArea from "../ui/forms/inputs/InputTextArea";
import { CATEGORY_KEYS, getCategoryName } from "../../utils/treatmentUtils";
import { CreateTreatmentRequest } from "../../hooks/queries/useTreatmentQuery";
import { ScissorsIcon } from "@heroicons/react/24/solid";

interface AddTreatmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (treatment: CreateTreatmentRequest) => void;
  isSaving: boolean;
}

const AddTreatmentModal: React.FC<AddTreatmentModalProps> = ({
  isOpen,
  onClose,
  onSave,
  isSaving,
}) => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState<CreateTreatmentRequest>({
    categoryKey: "",
    name: "",
    price: 0,
    duration: 1,
    advancePayment: 0,
    description: "",
    subcategory: "",
    defaultContractLocale: "en",
    metadataJson: "{}",
  });

  const handleChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: name === "price" || name === "duration" || name === "advancePayment"
        ? parseFloat(value) || 0
        : value,
    }));
  };

  const handleCategoryChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      categoryKey: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleClose = () => {
    setFormData({
      categoryKey: "",
      name: "",
      price: 0,
      duration: 1,
      advancePayment: 0,
      description: "",
      subcategory: "",
      defaultContractLocale: "en",
      metadataJson: "{}",
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <CreateForm
      open={isOpen}
      onClose={handleClose}
      title={t("add_treatment")}
      icon={<ScissorsIcon/>}
      maxWidth="max-w-2xl"
    >
      <FormWrapper onSubmit={handleSubmit}>
        <div className="space-y-4">
          <InputText
            label={t("name")}
            value={formData.name}
            onChange={(value) => handleChange("name", value)}
            required
          />
          <InputDropdown
            label={t("category")}
            value={formData.categoryKey}
            onChange={handleCategoryChange}
            required
          >
            <option value="">{t("select_category")}</option>
            {Object.values(CATEGORY_KEYS).map((categoryKey) => (
              <option key={categoryKey} value={categoryKey}>
                {getCategoryName(categoryKey, t)}
              </option>
            ))}
          </InputDropdown>
          <InputText
            label={t("subcategory")}
            value={formData.subcategory}
            onChange={(value) => handleChange("subcategory", value)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputText
              label={`${t("duration")} (slots x15 min)`}
              type="number"
              value={formData.duration.toString()}
              onChange={(value) => handleChange("duration", value)}
              required
            />

            <InputText
              label={t("price")}
              type="number"
              value={formData.price.toString()}
              onChange={(value) => handleChange("price", value)}
              required
            />
          </div>

          <InputText
            label={t("advance_payment")}
            type="number"
            value={formData.advancePayment.toString()}
            onChange={(value) => handleChange("advancePayment", value)}
          />

          <InputTextArea
            label={t("description")}
            value={formData.description}
            onChange={(value) => handleChange("description", value)}
            rows={4}
          />
        </div>

        <ButtonWrapper className="mt-6">
          <CancelButton onClick={handleClose} />
          <SubmitButton
            text={isSaving ? t("saving") : t("Add")}
            disabled={isSaving}
          />
        </ButtonWrapper>
      </FormWrapper>
    </CreateForm>
  );
};

export default AddTreatmentModal;

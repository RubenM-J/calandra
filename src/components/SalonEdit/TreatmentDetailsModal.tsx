import React, { useState, useEffect } from "react";
import CreateForm from "../ui/forms/CreateForm";
import { useLanguage } from "../../hooks/useTranslation";
import FormWrapper from "../ui/wrappers/FormWrapper";
import ButtonWrapper from "../ui/wrappers/ButtonWrapper";
import CancelButton from "../ui/buttons/CancelButton";
import SaveButton from "../ui/buttons/SaveButton";
import InputText from "../ui/forms/inputs/InputText";
import InputDropdown from "../ui/forms/inputs/InputDropdown";
import InputTextArea from "../ui/forms/inputs/InputTextArea";
import { TreatmentData } from "../../types/treatment";
import { getCategoryName, CATEGORY_KEYS } from "../../utils/treatmentUtils";
import { UpdateTreatmentRequest } from "../../hooks/queries/useTreatmentQuery";
import { ScissorsIcon } from "@heroicons/react/24/solid";

interface TreatmentDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (treatment: UpdateTreatmentRequest) => void;
  isSaving: boolean;
  treatment: TreatmentData | null;
}

const TreatmentDetailsModal: React.FC<TreatmentDetailsModalProps> = ({
  isOpen,
  onClose,
  onSave,
  isSaving,
  treatment,
}) => {
  const { t } = useLanguage();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<UpdateTreatmentRequest>({
    categoryKey: "",
    name: "",
    price: 0,
    duration: 1,
    advancePayment: 0,
    description: "",
    subcategory: "",
    defaultContractLocale: "en",
    metadataJson: "{}",
    isActive: true,
  });

  useEffect(() => {
    if (treatment) {
      setFormData({
        categoryKey: treatment.categoryKey || "",
        name: treatment.name,
        price: treatment.price,
        duration: treatment.duration,
        advancePayment: treatment.advancePayment,
        description: treatment.description,
        subcategory: treatment.subcategory,
        defaultContractLocale: treatment.defaultContractLocale,
        metadataJson: treatment.metadataJson,
        isActive: treatment.isActive,
      });
    }
  }, [treatment]);

  const handleEditToggle = () => {
    if (isEditing && treatment) {
      // Reset form data if canceling edit
      setFormData({
        categoryKey: treatment.categoryKey || "",
        name: treatment.name,
        price: treatment.price,
        duration: treatment.duration,
        advancePayment: treatment.advancePayment,
        description: treatment.description,
        subcategory: treatment.subcategory,
        defaultContractLocale: treatment.defaultContractLocale,
        metadataJson: treatment.metadataJson,
        isActive: treatment.isActive,
      });
    }
    setIsEditing(!isEditing);
  };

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
    setIsEditing(false);
  };

  const handleClose = () => {
    setIsEditing(false);
    onClose();
  };

  if (!isOpen || !treatment) return null;

  return (
    <CreateForm
      open={isOpen}
      onClose={handleClose}
      onEdit={handleEditToggle}
      editTitle={isEditing ? undefined : t("edit_treatment")}
      title={treatment.name}
      icon={<ScissorsIcon />}
      maxWidth="max-w-2xl"
    >
      <FormWrapper onSubmit={handleSubmit}>
        <div className="space-y-4">
          {isEditing ? (
            <>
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
            </>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("name")}
                </label>
                <p className="text-gray-900">{treatment.name}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("category")}
                </label>
                <p className="text-gray-900">
                  {getCategoryName(treatment.categoryKey || "", t)}
                </p>
              </div>

              {treatment.subcategory && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t("subcategory")}
                  </label>
                  <p className="text-gray-900">{treatment.subcategory}</p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t("duration")}
                  </label>
                  <p className="text-gray-900">{treatment.duration * 15} min</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t("price")}
                  </label>
                  <p className="text-gray-900">€{treatment.price.toFixed(2)}</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("advance_payment")}
                </label>
                <p className="text-gray-900">€{treatment.advancePayment.toFixed(2)}</p>
              </div>

              {treatment.description && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t("description")}
                  </label>
                  <p className="text-gray-900 whitespace-pre-wrap">{treatment.description}</p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("status")}
                </label>
                <p className="text-gray-900">
                  {treatment.isActive ? t("active") : t("inactive")}
                </p>
              </div>
            </>
          )}
        </div>

        <ButtonWrapper className="mt-6">
          <CancelButton onClick={isEditing ? handleEditToggle : handleClose}>
            {isEditing ? t("cancel") : t("close")}
          </CancelButton>
          {isEditing && (
            <SaveButton
              onClick={() => handleSubmit({ preventDefault: () => {} } as React.FormEvent)}
              disabled={isSaving}
              text={isSaving ? t("saving") : t("save")}
            />
          )}
        </ButtonWrapper>
      </FormWrapper>
    </CreateForm>
  );
};

export default TreatmentDetailsModal;

import React, { useState } from "react";
import CreateForm from "../ui/forms/CreateForm";
import CancelButton from "../ui/buttons/CancelButton";
import SubmitButton from "../ui/buttons/SubmitButton";
import FormTextarea from "../ui/elements/FormTextarea";
import InputDropdown from "../ui/forms/inputs/InputDropdown";
import ButtonWrapper from "../ui/wrappers/ButtonWrapper";
import FormWrapper from "../ui/wrappers/FormWrapper";
import { useLanguage } from "../../hooks/useTranslation";
import { ExclamationTriangleIcon, DocumentTextIcon, FlagIcon } from "@heroicons/react/24/outline";

interface AttentionItemCreateModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (description: string, priority: "Low" | "Medium" | "High") => void;
  isPending: boolean;
}

const AttentionItemCreateModal: React.FC<AttentionItemCreateModalProps> = ({
  open,
  onClose,
  onSubmit,
  isPending,
}) => {
  const { t } = useLanguage();
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High">("Medium");

  const resetForm = () => {
    setDescription("");
    setPriority("Medium");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(description, priority);
    resetForm();
  };

  if (!open) return null;

  return (
    <CreateForm
      open={open}
      onClose={handleClose}
      title={t("add_attention_item")}
      subtitle={t("create_new_attention_item")}
      icon={<ExclamationTriangleIcon />}
    >
      <FormWrapper onSubmit={handleSubmit}>
        <FormTextarea
          label={t("description")}
          icon={<DocumentTextIcon />}
          value={description}
          onChange={(value) => setDescription(value)}
          placeholder={t("enter_attention_item_description")}
          rows={4}
          required
        />
        <InputDropdown
          label={t("priority")}
          icon={<FlagIcon />}
          value={priority}
          onChange={(value) => setPriority(value as "Low" | "Medium" | "High")}
          required
        >
          <option value="Low">{t("low")}</option>
          <option value="Medium">{t("medium")}</option>
          <option value="High">{t("high")}</option>
        </InputDropdown>
        <ButtonWrapper>
          <CancelButton onClick={handleClose} />
          <SubmitButton disabled={!description.trim() || isPending}
            text={isPending ? t("creating") : t("create_attention_item")}
          />
        </ButtonWrapper>
      </FormWrapper>
    </CreateForm>
  );
};

export default AttentionItemCreateModal;
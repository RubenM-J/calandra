import React, { useState } from "react";
import { TodoCreateRequest } from "../../types/todo";
import CancelButton from "../ui/buttons/CancelButton";
import SubmitButton from "../ui/buttons/SubmitButton";
import FormTextarea from "../ui/elements/FormTextarea";
import CreateForm from "../ui/forms/CreateForm";
import InputText from "../ui/forms/inputs/InputText";
import FormWrapper from "../ui/wrappers/FormWrapper";
import ButtonWrapper from "../ui/wrappers/ButtonWrapper";
import { CheckCircleIcon, DocumentTextIcon } from "@heroicons/react/24/outline";
import { useLanguage } from "../../hooks/useTranslation";

interface TodoCreateModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: TodoCreateRequest) => void;
}

const CreateModal: React.FC<TodoCreateModalProps> = ({ open, onClose, onSubmit }) => {
  const { t } = useLanguage();
  const [label, setLabel] = useState("");
  const [description, setDescription] = useState("");

  const resetForm = () => {
    setLabel("");
    setDescription("");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit({ label, description });
    resetForm();
  }

  return (
    <CreateForm
      open={open}
      onClose={handleClose}
      title={t('create_new_todo')}
      subtitle={t('add_new_task')}
      icon={<CheckCircleIcon />}
    >
      <FormWrapper onSubmit={handleSubmit}>
        <InputText
          label={t('title')}
          icon={<CheckCircleIcon />}
          value={label}
          onChange={setLabel}
          placeholder={t('enter_todo_title')}
          required
        />
        <FormTextarea
          label={t('description')}
          icon={<DocumentTextIcon />}
          value={description}
          onChange={(value) => setDescription(value)}
          placeholder={t('enter_todo_description')}
          rows={3}
        />
        <ButtonWrapper>
          <CancelButton onClick={handleClose} />
          <SubmitButton
            disabled={!label.trim()}
            text={t('create_todo')}
          />
        </ButtonWrapper>
      </FormWrapper>
    </CreateForm>
  );
};

export default CreateModal;
import React, { useState } from "react";
import CreateForm from "../../ui/forms/CreateForm";
import FormTextarea from "../../ui/elements/FormTextarea";
import FormWrapper from "../../ui/wrappers/FormWrapper";
import CancelButton from "../../ui/buttons/CancelButton";
import SubmitButton from "../../ui/buttons/SubmitButton";
import InputText from "../../ui/forms/inputs/InputText";
import ButtonWrapper from "../../ui/wrappers/ButtonWrapper";
import {
  BeakerIcon,
  TagIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";

interface ProductCreateModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; description: string }) => void;
}

const ProductCreateModal: React.FC<ProductCreateModalProps> = ({ open, onClose, onSubmit }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit({ name, description });
    setName("");
    setDescription("");
    onClose();
  }

  return (
    <CreateForm
      open={open}
      onClose={onClose}
      title="Create New Product"
      subtitle="Add a new product to your inventory"
      icon={<BeakerIcon />}
      maxWidth="max-w-md"
    >
      <FormWrapper onSubmit={handleSubmit}>
        <InputText
          label="Product Name"
          icon={<TagIcon />}
          value={name}
          onChange={setName}
          placeholder="Enter product name..."
          required
        />
        <FormTextarea
          label="Description"
          icon={<DocumentTextIcon />}
          value={description}
          onChange={setDescription}
          placeholder="Describe the product..."
          rows={3}
          required={true}
        />
        <ButtonWrapper>
          <CancelButton onClick={onClose} />
          <SubmitButton
            disabled={!name.trim() || !description.trim()}
            text="Create Product"
          />
        </ButtonWrapper>
      </FormWrapper>
    </CreateForm>
  );
};

export default ProductCreateModal;
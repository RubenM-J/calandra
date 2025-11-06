import React, { useState } from "react";
import { useCreateClientMutation } from "../../hooks/queries/useClientQuery";
import { useLanguage } from "../../hooks/useTranslation";
import CreateForm from "../ui/forms/CreateForm";
import FormWrapper from "../ui/wrappers/FormWrapper";
import ButtonWrapper from "../ui/wrappers/ButtonWrapper";
import InputText from "../ui/forms/inputs/InputText";
import CancelButton from "../ui/buttons/CancelButton";
import SubmitButton from "../ui/buttons/SubmitButton";
import { UserPlusIcon, UserIcon, PhoneIcon, EnvelopeIcon } from "@heroicons/react/24/outline";

export type CreateClientModalProps = {
  open: boolean;
  onClose: () => void;
  phoneNumber?: string;
};

const CreateClientModal = ({
  open,
  onClose,
  phoneNumber = "",
}: CreateClientModalProps) => {
  const { t } = useLanguage();
  const { mutate: createClient, isPending } = useCreateClientMutation();

  const extractPhoneNumber = (input: string): string => {

    const phoneMatch = input.match(/\(([^)]+)\)$/);
    if (phoneMatch) {
      return phoneMatch[1];
    }

    if (/^[\d\s\-\+\(\)]+$/.test(input.trim())) {
      return input.trim();
    }

    return "";
  };

  const initialPhone = extractPhoneNumber(phoneNumber);
  console.log("phoneNumber prop:", phoneNumber);
  console.log("extracted phone:", initialPhone);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: initialPhone,
    email: "",
  });

  const [errors, setErrors] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
  });

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {
      firstName: "",
      lastName: "",
      phone: "",
      email: "",
    };

    if (!form.firstName.trim()) {
      newErrors.firstName = "First name is required";
    }

    if (!form.lastName.trim()) {
      newErrors.lastName = "Last name is required";
    }

    if (!form.phone.trim()) {
      newErrors.phone = "Phone number is required";
    }

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    setErrors(newErrors);
    return !Object.values(newErrors).some((error) => error !== "");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    const clientData = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      phoneNumber: form.phone.trim(),
      email: form.email.trim() || undefined,
    };

    console.log("Creating client with data:", clientData);

    createClient(
      { data: clientData },
      {
        onSuccess: () => {
          console.log("Client created successfully!");
          onClose();
        },
        onError: (error) => {
          console.error("Failed to create client:", error);
        },
      }
    );
  };

  if (!open) return null;

  return (
    <CreateForm
      open={open}
      onClose={onClose}
      title={t("new_client")}
      subtitle="Add a new client to your database"
      icon={<UserPlusIcon />}
      maxWidth="max-w-md"
    >
      <FormWrapper onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-4">
          <InputText
            label={t("first_name")}
            icon={<UserIcon />}
            value={form.firstName}
            onChange={(value) => handleChange("firstName", value)}
            placeholder={t("first_name")}
            required
          />
          <InputText
            label={t("last_name")}
            icon={<UserIcon />}
            value={form.lastName}
            onChange={(value) => handleChange("lastName", value)}
            placeholder={t("last_name")}
            required
          />
        </div>

        {(errors.firstName || errors.lastName) && (
          <div className="flex space-x-2 text-sm -mt-4">
            {errors.firstName && (
              <span className="text-red-600 flex-1">{errors.firstName}</span>
            )}
            {errors.lastName && (
              <span className="text-red-600 flex-1">{errors.lastName}</span>
            )}
          </div>
        )}

        <InputText
          label={t("phone_number")}
          icon={<PhoneIcon />}
          type="tel"
          value={form.phone}
          onChange={(value) => handleChange("phone", value)}
          placeholder={t("phone_number")}
          required
        />

        {errors.phone && (
          <div className="text-sm text-red-600 -mt-4">{errors.phone}</div>
        )}

        <InputText
          label={`${t("email")} (${t("optional")})`}
          icon={<EnvelopeIcon />}
          type="email"
          value={form.email}
          onChange={(value) => handleChange("email", value)}
          placeholder={`${t("email")} (${t("optional")})`}
        />

        {errors.email && (
          <div className="text-sm text-red-600 -mt-4">{errors.email}</div>
        )}

        <ButtonWrapper>
          <CancelButton onClick={onClose} />
          <SubmitButton
            disabled={isPending}
            text={isPending ? `${t("adding")}...` : `${t("add")} Client`}
          />
        </ButtonWrapper>
      </FormWrapper>
    </CreateForm>
  );
};

export default CreateClientModal;

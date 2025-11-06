import React, { useState, useEffect } from "react";
import { useLanguage } from "../../hooks/useTranslation";
import CreateForm from "../ui/forms/CreateForm";
import { CalendarDaysIcon, DocumentTextIcon, ExclamationTriangleIcon, FlagIcon } from "@heroicons/react/24/outline";
import { AttentionItem } from "../../types/client";
import CancelButton from "../ui/buttons/CancelButton";
import SubmitButton from "../ui/buttons/SubmitButton";
import FormTextarea from "../ui/elements/FormTextarea";
import InputDropdown from "../ui/forms/inputs/InputDropdown";
import InputCheckbox from "../ui/forms/inputs/InputCheckbox";
import InputDate from "../ui/forms/inputs/InputDate";

interface AttentionItemDetailsModalProps {
  item: AttentionItem | null;
  onClose: () => void;
  onUpdate: (description: string, priority: "Low" | "Medium" | "High", done: boolean, deadlineUtc?: string) => void;
  isPending?: boolean;
}

const AttentionItemDetailsModal: React.FC<AttentionItemDetailsModalProps> = ({
  item,
  onClose,
  onUpdate,
  isPending = false,
}) => {
  const { t } = useLanguage();
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High">("Low");
  const [done, setDone] = useState(false);
  const [deadline, setDeadline] = useState("");

  useEffect(() => {
    if (item) {
      setDescription(item.description);
      setPriority(item.priority as "Low" | "Medium" | "High");
      setDone(item.done);
      setDeadline(item.deadlineUtc ? new Date(item.deadlineUtc).toISOString().slice(0, 16) : "");
    }
  }, [item]);

  if (!item) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate(description, priority, done, deadline || undefined);
  };

  return (
    <CreateForm
      open={!!item}
      onClose={onClose}
      title={t("attention_item_details")}
      subtitle={t("view_attention_item")}
      icon={<ExclamationTriangleIcon className="h-5 w-5" />}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <FormTextarea
            label={t("description")}
          value={description}
          onChange={(e) => setDescription(e)}
          rows={4}
          required
          icon={<DocumentTextIcon className="h-4 w-4" />}
        />
        <InputDropdown
          label={t("priority")}
          icon={<FlagIcon className="h-5 w-5" />}
          value={priority}
          onChange={(value) => setPriority(value as "Low" | "Medium" | "High")}
        >
          <option value="Low">{t("low")}</option>
          <option value="Medium">{t("medium")}</option>
          <option value="High">{t("high")}</option>
        </InputDropdown>
        <InputCheckbox
          label={t("status")}
          icon={<ExclamationTriangleIcon className="h-5 w-5" />}
          checked={done}
          onChange={setDone}
          checkedText={t("done")}
          uncheckedText={t("pending")}
        />
        <InputDate
          label={t("deadline") + ` (${t("optional")})`}
          icon={<CalendarDaysIcon className="h-5 w-5" />}
          value={deadline}
          onChange={setDeadline}
          type="datetime-local"
        />
        <div className="flex justify-end space-x-3 pt-4">
          <CancelButton onClick={onClose} disabled={isPending} />
          <SubmitButton onClick={() => handleSubmit} disabled={isPending} text={isPending ? t("saving") : t("save")} />
        </div>
      </form>
    </CreateForm>
  );
};

export default AttentionItemDetailsModal;
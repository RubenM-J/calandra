import React, { useState, useEffect } from "react";
import { StaffData } from "../../types/staff";
import { useStaffAgendaQuery } from "../../hooks/queries/useStaffQuery";
import { t } from "i18next";
import CreateForm from "../ui/forms/CreateForm";
import { ClockIcon } from "@heroicons/react/24/outline";
import SubmitButton from "../ui/buttons/SubmitButton";
import CancelButton from "../ui/buttons/CancelButton";
import { useLanguage } from "../../hooks/useTranslation";
import FormWrapper from "../ui/wrappers/FormWrapper";
import ButtonWrapper from "../ui/wrappers/ButtonWrapper";
import StaffWorkDay from "./StaffWorkDay";

const daysOfWeek = [
      t("monday"),
      t("tuesday"),
      t("wednesday"),
      t("thursday"),
      t("friday"),
      t("saturday"),
      t("sunday"),
    ];

export type StaffHours = {
  [day: string]: { start: string; end: string; off: boolean };
};

interface StaffHoursEditProps {
  staff: StaffData;
  initialHours?: StaffHours;
  onSave: (hours: StaffHours) => void;
  onCancel: () => void;
}

const defaultHours: StaffHours = daysOfWeek.reduce((acc, day) => {
  acc[day] = { start: "09:00", end: "17:00", off: false };
  return acc;
}, {} as StaffHours);

const StaffHoursEdit: React.FC<StaffHoursEditProps> = ({ staff, initialHours, onSave, onCancel }) => {
  const [hours, setHours] = useState<StaffHours>(initialHours || defaultHours);
  const [originalHours, setOriginalHours] = useState<StaffHours>(initialHours || defaultHours);
  const { mutate: fetchAgenda, data } = useStaffAgendaQuery(staff.id);
  const { t } = useLanguage();

  const getDayName = (day: string) => {
    const dayMap: { [key: string]: { full: string; short: string } } = {
      [t("monday")]: { full: day, short: t('monday_short') },
      [t("tuesday")]: { full: day, short: t('tuesday_short') },
      [t("wednesday")]: { full: day, short: t('wednesday_short') },
      [t("thursday")]: { full: day, short: t('thursday_short') },
      [t("friday")]: { full: day, short: t('friday_short') },
      [t("saturday")]: { full: day, short: t('saturday_short') },
      [t("sunday")]: { full: day, short: t('sunday_short') },
    };
    return dayMap[day] || { full: day, short: day };
  };

  useEffect(() => {
    fetchAgenda();
  }, [staff.id]);

  useEffect(() => {
    if (data && data.workingHours) {
      const apiToLocal: StaffHours = { ...defaultHours };
      data.workingHours.forEach(({ day, openTime, closeTime }) => {
        apiToLocal[day] = { start: openTime, end: closeTime, off: false };
      });

      Object.keys(apiToLocal).forEach((day) => {
        if (!data.workingHours.some((d) => d.day === day)) {
          apiToLocal[day].off = true;
        }
      });
      setHours(apiToLocal);
      setOriginalHours(apiToLocal);
    }
  }, [data]);

  const handleChange = (day: string, field: "start" | "end", value: string) => {
    setHours((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

  const handleOffChange = (day: string, checked: boolean) => {
    setHours((prev) => ({
      ...prev,
      [day]: { ...prev[day], off: checked },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(hours);
    onCancel();
  };

  const hasChanges = () => {
    return JSON.stringify(hours) !== JSON.stringify(originalHours);
  };

  return (
    <CreateForm
      open={true}
      onClose={onCancel}
      title={`${t("workinghours_edit")}`}
      subtitle={staff.name}
      icon={<ClockIcon />}
      maxWidth="max-w-lg"
    >
      <FormWrapper onSubmit={handleSubmit}>
        <div className="space-y-2">
          {daysOfWeek.map((day) => {
            const dayNames = getDayName(day);
            return (
              <StaffWorkDay
                key={day}
                day={day}
                dayNames={dayNames}
                hours={hours[day]}
                onStartChange={(value) => handleChange(day, "start", value)}
                onEndChange={(value) => handleChange(day, "end", value)}
                onOffChange={(checked) => handleOffChange(day, checked)}
              />
            );
          })}
        </div>
        <ButtonWrapper>
          <CancelButton onClick={onCancel} />
          <SubmitButton text={t("save")} disabled={!hasChanges()} />
        </ButtonWrapper>
      </FormWrapper>
    </CreateForm>
  );
};

export default StaffHoursEdit;
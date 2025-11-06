import { Dispatch, SetStateAction, useState } from "react";
import { OpeningHoursData } from "../../types/openingHours";
import { DetailedSalonData } from "../../types/salon";
import { ClockIcon } from "@heroicons/react/24/solid";
import Switch from "../ui/buttons/Switch";
import { UpdateOpeningHoursRequest, useUpdateSalonOpeningHoursMutation } from "../../hooks/queries/useSalonQuery";
import { useLanguage } from "../../hooks/useTranslation";

interface OpeningHoursEditsProps {
  openingHours: OpeningHoursData[];
  setOpeningHours: Dispatch<SetStateAction<OpeningHoursData[]>>;
  originalSalon: DetailedSalonData;
}

const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const OpeningHoursEdits = ({ openingHours, setOpeningHours, originalSalon }: OpeningHoursEditsProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const { mutate: updateSalon } = useUpdateSalonOpeningHoursMutation();
  const { t } = useLanguage();
  const [formData, setFormData] = useState<OpeningHoursData[]>(openingHours);

  const [enabledDays, setEnabledDays] = useState<{ [key: string]: boolean }>(
    DAYS_OF_WEEK.reduce((acc, day) => {
      const dayData = openingHours.find(h => h.day === day);
      acc[day] = dayData ? true : false;
      return acc;
    }, {} as { [key: string]: boolean })
  );

  // Function to get day name based on screen size
  const getDayName = (day: string) => {
    const dayMap: { [key: string]: { full: string; short: string } } = {
      Monday: { full: day, short: t('monday_short') },
      Tuesday: { full: day, short: t('tuesday_short') },
      Wednesday: { full: day, short: t('wednesday_short') },
      Thursday: { full: day, short: t('thursday_short') },
      Friday: { full: day, short: t('friday_short') },
      Saturday: { full: day, short: t('saturday_short') },
      Sunday: { full: day, short: t('sunday_short') },
    };
    
    return dayMap[day] || { full: day, short: day };
  };

  const handleDayToggle = (day: string, checked: boolean) => {
    setEnabledDays(prev => ({ ...prev, [day]: checked }));

    if (checked) {

      const newDay: OpeningHoursData = {
        day,
        openTime: "09:00",
        closeTime: "17:00"
      };
      setFormData(prev => [...prev.filter(h => h.day !== day), newDay]);
    } else {

      setFormData(prev => prev.filter(h => h.day !== day));
    }
  };

  const handleTimeChange = (day: string, field: 'openTime' | 'closeTime', value: string) => {
    setFormData(prev => prev.map(h => {
      if (h.day === day) {
        return { ...h, [field]: value };
      }
      return h;
    }));
  };

  const handleSave = () => {

    const enabledFormData = formData.filter(day => enabledDays[day.day]);
    setOpeningHours(enabledFormData);
    setIsEditing(false);
    var updateRequest: UpdateOpeningHoursRequest = {
      openingHours: enabledFormData
    }
    updateSalon({
        salonId: originalSalon.id,
        data: updateRequest
    });
  };

  const handleCancel = () => {
    setFormData(openingHours);
    setEnabledDays(
      DAYS_OF_WEEK.reduce((acc, day) => {
        const dayData = openingHours.find(h => h.day === day);
        acc[day] = dayData ? true : false;
        return acc;
      }, {} as { [key: string]: boolean })
    );
    setIsEditing(false);
  };

  return (
    <section className="space-y-4">

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <ClockIcon width={32} height={32} className="text-cal-orange" />
          <span>Opening hours</span>
        </h2>
        {isEditing ? (
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="py-1 px-4 rounded-full bg-orange-500 text-white font-semibold"
            >
              Save
            </button>
            <button
              onClick={handleCancel}
              className="py-1 px-4 rounded-full bg-neutral-200 font-semibold"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setIsEditing(true)}
            className="py-1 px-4 rounded-full bg-orange-100 text-orange-600 font-semibold"
          >
            Edit
          </button>
        )}
      </div>

      <div className="space-y-4">
        {DAYS_OF_WEEK.map((day) => {
          const dayNames = getDayName(day);
          return (
            <div key={day} className="grid grid-cols-[80px_50px_1fr] sm:grid-cols-[120px_60px_1fr] gap-2 sm:gap-4 items-center">
              <div>
                <span className="font-medium">
                  <span className="sm:hidden">{dayNames.short}</span>
                  <span className="hidden sm:inline">{dayNames.full}</span>
                </span>
              </div>
              <div className="flex justify-center">
                <Switch
                  checked={enabledDays[day]}
                  onChange={(checked) => handleDayToggle(day, checked)}
                  disabled={!isEditing}
                />
              </div>
              <div className="w-full sm:w-[320px]">
                {enabledDays[day] ? (
                  <div className="flex justify-between gap-1 sm:gap-0">
                    <div className="relative flex-1 sm:flex-none">
                      <span className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 text-xs sm:text-sm text-gray-500">From</span>
                      <input
                        type="time"
                        value={formData.find(h => h.day === day)?.openTime || "09:00"}
                        onChange={(e) => handleTimeChange(day, 'openTime', e.target.value)}
                        disabled={!isEditing}
                        className={`w-full pl-10 sm:pl-14 py-2 rounded-md border border-gray-300 ${
                          isEditing ? "bg-white" : "bg-gray-100"
                        }`}
                      />
                    </div>
                    <div className="relative flex-1 sm:flex-none">
                      <span className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 text-xs sm:text-sm text-gray-500">to</span>
                      <input
                        type="time"
                        value={formData.find(h => h.day === day)?.closeTime || "17:00"}
                        onChange={(e) => handleTimeChange(day, 'closeTime', e.target.value)}
                        disabled={!isEditing}
                        className={`w-full pl-6 sm:pl-8 py-2 rounded-md border border-gray-300 ${
                          isEditing ? "bg-white" : "bg-gray-100"
                        }`}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="w-full sm:w-[320px] bg-gray-100 rounded-md border border-gray-300 py-2 px-2 sm:px-3 text-gray-500">
                    Closed
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default OpeningHoursEdits;
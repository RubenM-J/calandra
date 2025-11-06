import { useLanguage } from "../../hooks/useTranslation";

export type CalendarView = "month" | "week" | "day";

interface Props {
  value: CalendarView;
  onChange: (view: CalendarView) => void;
}

const views: CalendarView[] = ["month", "week", "day"];

const getRoundingByIndex = (idx: number) => {
  if (idx === 0) {

    return "rounded-tl-[22px] rounded-bl-[22px] rounded-tr-[12px] rounded-br-[12px]";
  } else if (idx === views.length - 1) {

    return "rounded-tr-[22px] rounded-br-[22px] rounded-tl-[12px] rounded-bl-[12px]";
  } else {

    return "rounded-full";
  }
};

const CalendarViewButton = ({ value, onChange }: Props) => {
  const { t } = useLanguage();

  const getViewLabel = (view: CalendarView) => {
    // Show short labels on mobile (< 1024px), full labels on desktop
    const mobileLabels = {
      day: "1",
      week: "7", 
      month: "31"
    };
    
    return (
      <>
        <span className="lg:hidden">{mobileLabels[view]}</span>
        <span className="hidden lg:inline">{t(`calendar_view_${view}`)}</span>
      </>
    );
  };

  return (
    <div className="relative inline-block">
      <div className="flex gap-2 relative">
        {views.map((view, idx) => {
          const isSelected = view === value;
          const textColor = isSelected ? "text-white" : "text-gray-500";
          const bgColor = isSelected ? "bg-cal-orange" : "bg-transparent";

          return (
            <button
              key={view}
              onClick={() => onChange(view)}
              className={`
                ${getRoundingByIndex(idx)}
                ${bgColor} ${textColor}
                w-[40px] lg:w-[127px] py-1 px-1 lg:py-3 lg:px-4
                flex items-center justify-center
                font-dm-sans font-semibold text-base leading-5
                transition-all duration-200 ease-in-out
                hover:${!isSelected ? "text-gray-700" : ""}
                ${isSelected ? "cursor-default" : "cursor-pointer"}
              `}
            >
              {getViewLabel(view)}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarViewButton;

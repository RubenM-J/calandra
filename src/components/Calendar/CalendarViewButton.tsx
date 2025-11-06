import { motion } from "framer-motion";
import { useRef } from "react";
import { useLanguage } from "../../hooks/useTranslation";

export type CalendarView = "month" | "week" | "day";

interface Props {
  value: CalendarView;
  onChange: (view: CalendarView) => void;
}

const views: CalendarView[] = ["month", "week", "day"];

const CalendarViewButton = ({ value, onChange }: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  const getViewLabel = (view: CalendarView) => {
    return t(`calendar_view_${view}`);
  };

  return (
    <div
      ref={containerRef}
      className="relative inline-flex bg-white rounded-full p-1 shadow-sm border border-gray-100"
    >
      <motion.div
        layoutId="highlight"
        className="absolute rounded-full bg-cal-orange shadow-md"
        style={{

          width: `calc(${100 / views.length}%)`,

          height: "calc(100% - 8px)",
          left: `${(100 / views.length) * views.indexOf(value)}%`,
          top: "4px",
        }}
        transition={{
          type: "spring",
          stiffness: 500,
          damping: 30,
          mass: 0.8,
        }}
      />

      <div className="flex">
        {views.map((view) => {
          const isSelected = view === value;
          return (
            <button
              key={view}
              onClick={() => onChange(view)}
              className={`
                relative z-10 
                px-6 py-2
                rounded-full 
                transition-colors duration-200 ease-in-out
                flex items-center justify-center
                w-[75px] h-[33px]
                ${
                  isSelected
                    ? "text-white text-sm !text-center"
                    : "text-[#6B7280] hover:text-[#374151] text-sm !text-center"
                }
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

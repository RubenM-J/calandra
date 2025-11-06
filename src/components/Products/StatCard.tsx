import React, { useState } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";

interface StatCardProps {
  value: string;
  label: string;
  colorClass: string;
}

const StatCard: React.FC<StatCardProps> = ({ value, label, colorClass }) => {
  const [expanded, setExpanded] = useState(false);
  return (
    <div
      className={`flex-1 bg-white rounded-xl shadow p-6 flex flex-col items-center justify-center relative cursor-pointer transition-shadow duration-150 ${
        expanded ? "ring-2 ring-cal-orange/40" : ""
      }`}
      tabIndex={0}
      role="button"
      aria-expanded={expanded}
      onClick={() => setExpanded((e) => !e)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") setExpanded((v) => !v);
      }}
    >
      <button
        className={`absolute top-3 right-3 p-1 rounded hover:bg-gray-100 focus:outline-none transition-transform ${
          expanded ? "rotate-180" : ""
        }`}
        aria-label={`Expand ${label}`}
        tabIndex={-1}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setExpanded((v) => !v);
        }}
      >
        <ChevronDownIcon className="w-5 h-5 text-gray-400" />
      </button>
      <span className={`text-3xl font-bold ${colorClass}`}>{value}</span>
      <span className="text-gray-500 mt-2">{label}</span>
      {expanded && (
        <div className="mt-4 w-full text-center text-gray-400 text-sm border-t pt-3">
          [Expanded content for {label}]
        </div>
      )}
    </div>
  );
};

export default StatCard;
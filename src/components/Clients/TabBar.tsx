import React from "react";

export type ClientTab = "all" | "top" | "inactive";

interface TabBarProps {
  selected: ClientTab;
  onSelect: (tab: ClientTab) => void;
}

const TabBar: React.FC<TabBarProps> = ({ selected, onSelect }) => {
  const tabs: { key: ClientTab; label: string }[] = [
    { key: "all", label: "All clients" },
    { key: "top", label: "Top clients" },
    { key: "inactive", label: "Inactive clients" },
  ];

  return (
    <div className="h-full pr-4">
      <div className="bg-white rounded-lg border p-4 sticky top-6">
        <nav className="flex flex-col gap-2 w-36">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => onSelect(t.key)}
              className={`text-left px-3 py-2 rounded-md transition-colors ${
                selected === t.key
                  ? "bg-cal-orange text-white font-medium"
                  : "bg-transparent text-gray-700 hover:bg-gray-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default TabBar;

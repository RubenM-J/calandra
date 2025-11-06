import * as HeroSolid from "@heroicons/react/24/solid";
import * as HeroOutline from "@heroicons/react/24/outline";

type IconName = keyof typeof HeroSolid;

type NavButtonProps = {
  tab: { id: string; label: string; icon: string };
  activeTab: string;
  onTabChange: (tabId: string) => void;
  inactive: boolean;
};

const NavButton = ({ tab, activeTab, onTabChange, inactive }: NavButtonProps) => {
  const isActive = activeTab === tab.id;
  const Icon = tab.icon
    ? isActive
      ? HeroSolid[tab.icon as IconName]
      : HeroOutline[tab.icon as IconName]
    : null;

  const baseClasses = "rounded-full py-2 px-3 text-left transition-all duration-200 border flex items-center gap-2";
  const activeClasses = "bg-cal-orange text-white font-semibold border-cal-orange";
  const inactiveClasses = "text-neutral-400 bg-neutral-100 cursor-not-allowed border-neutral-200";
  const defaultClasses = "text-neutral-600 hover:bg-cal-orange/10 border-neutral-100";

  return (
    <button
      key={tab.id}
      onClick={() => !inactive && onTabChange(tab.id)}
      disabled={inactive}
      className={`${baseClasses} ${
        inactive ? inactiveClasses : isActive ? activeClasses : defaultClasses
      }`}
    >
      {Icon && <Icon className="h-5 w-5" />}
      {tab.label}
    </button>
  );
};

export default NavButton;
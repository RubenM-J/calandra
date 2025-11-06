import NavButton from "./NavButton";

interface Tab {
  id: string;
  label: string;
  icon: string;
}

type SidebarNavigationProps = {
  tabs: Tab[];
  premTabs: Tab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
};

const Parent = ({ tabs, premTabs, activeTab, onTabChange }: SidebarNavigationProps) => {
  const allTabs = [...(tabs || []), ...(premTabs || [])];
  
  return (
    <>
      <div className="sm:hidden bg-white shadow-sm w-full">
        <div className="flex overflow-x-auto scrollbar-none px-4 py-2 gap-2">
          {allTabs.map((tab) => (
            <div key={tab.id} className="flex-shrink-0">
              <NavButton
                tab={tab}
                activeTab={activeTab}
                onTabChange={onTabChange}
                inactive={false}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="hidden sm:flex bg-white shadow-sm min-w-[220px] flex-col h-full rounded-bl-2xl rounded-tl-2xl">
        <div className="flex flex-col justify-between h-full">
          <div className="flex flex-col gap-2 p-4">
            {tabs.map((tab) => (
              <NavButton
                key={tab.id}
                tab={tab}
                activeTab={activeTab}
                onTabChange={onTabChange}
                inactive={false}
              />
            ))}
          </div>
          <div className="flex flex-col gap-2 p-4">
            {premTabs.map((tab) => (
              <NavButton
                key={tab.id}
                tab={tab}
                activeTab={activeTab}
                onTabChange={onTabChange}
                inactive={false}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default Parent;
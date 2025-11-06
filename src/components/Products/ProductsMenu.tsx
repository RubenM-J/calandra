import React from "react";
import { motion } from "framer-motion";
import Loading from "../ui/elements/Loading";

interface MenuItem {
  label: string;
  outlineIcon: (cls: string) => React.ReactNode;
  solidIcon: (cls: string) => React.ReactNode;
}

interface ProductsMenuProps {
  menuItems: MenuItem[];
  selectedIndex: number;
  setSelectedIndex: (idx: number) => void;
  loadingProducts: boolean;
}

export const ProductsMenu: React.FC<ProductsMenuProps> = ({ menuItems, selectedIndex, setSelectedIndex, loadingProducts }) => {
  return (
    <>
      <div className="sm:hidden bg-white shadow-sm w-full">
        {loadingProducts ? (
            <Loading />
        ) : (
          <div className="flex overflow-x-auto scrollbar-none px-4 py-3 gap-2">
            {menuItems.map((item, idx) => (
              <motion.button
                key={item.label}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className={`flex items-center flex-shrink-0 py-2 px-3 rounded-full text-sm font-medium cursor-pointer transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-cal-orange/40 whitespace-nowrap
                  ${selectedIndex === idx
                    ? "bg-cal-orange text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-cal-orange/10"}
                `}
                onClick={() => setSelectedIndex(idx)}
                type="button"
              >
                {selectedIndex === idx
                  ? item.solidIcon("w-4 h-4 mr-2")
                  : item.outlineIcon("w-4 h-4 mr-2")}
                {item.label}
              </motion.button>
            ))}
          </div>
        )}
      </div>

      <aside className="hidden sm:flex w-[180px] h-full flex-col items-stretch min-h-0 border-r border-slate-200">
        {loadingProducts ? (
          <Loading />
        ) : (
          <ul className="list-none p-0 m-0 pt-3">
            {menuItems.map((item, idx) => (
              <motion.li
                key={item.label}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className="mb-1"
              >
                <button
                  className={`flex items-center w-[90%] ml-[5%] py-3 px-4 rounded-xl text-base font-medium cursor-pointer transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-cal-orange/40
                    ${selectedIndex === idx
                      ? "bg-cal-orange text-white hover:brightness-110"
                      : "bg-white text-gray-700 hover:bg-cal-orange/10"}
                  `}
                  onClick={() => setSelectedIndex(idx)}
                  type="button"
                >
                  {selectedIndex === idx
                    ? item.solidIcon("w-5 h-5 mr-3")
                    : item.outlineIcon("w-5 h-5 mr-3")}
                  {item.label}
                </button>
              </motion.li>
            ))}
          </ul>
        )}
      </aside>
    </>
  );
};
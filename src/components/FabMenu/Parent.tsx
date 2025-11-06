import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PlusIcon, XMarkIcon, ChatBubbleLeftIcon } from "@heroicons/react/24/outline";
import { useLocation } from "@tanstack/react-router";
import { useLanguage } from "../../hooks/useTranslation";
import { useUIStore } from "../../store/useUIStore";

interface FabAction {
  id: string;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  color?: string;
  routes?: string[];
}

interface FabMenuProps {
  actions: FabAction[];
}

const FabMenu: React.FC<FabMenuProps> = ({ actions }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { pathname } = useLocation();
  const { t } = useLanguage();
  const { setFullscreenChat, isFullscreenChat } = useUIStore();

  const visibleActions = actions.filter(
    (a) => !a.routes || a.routes.includes(pathname)
  );

  return (
    <div className={`fixed bottom-6 right-6 z-50 ${isFullscreenChat ? 'hidden' : ''}`}>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            className="fixed inset-0 bg-black/20 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsExpanded(false)}
            style={{ zIndex: -1 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isExpanded && visibleActions.length > 0 && (
          <div className="absolute bottom-16 right-0 flex flex-col space-y-3">
            {visibleActions.map((action, index) => (
              <motion.button
                key={action.id}
                initial={{ opacity: 0, scale: 0, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0, y: 20 }}
                transition={{
                  delay: index * 0.04,
                  type: "spring",
                  stiffness: 600,
                  damping: 18,
                }}
                onClick={() => {
                  action.onClick();
                  setIsExpanded(false);
                }}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.95 }}
                className={`
                  group relative w-14 h-14
                  bg-white rounded-xl shadow-lg
                  flex items-center justify-center
                  hover:bg-cal-orange
                  transition-all duration-200
                  ${action.color ?? ""}
                `}
              >

                <div className="w-6 h-6 text-cal-orange group-hover:text-white">
                  {action.icon}
                </div>

                <div
                  className="
                  absolute right-full mr-3 px-3 py-2
                  bg-gray-900 text-white text-xs rounded-lg
                  opacity-0 group-hover:opacity-100
                  transition-opacity pointer-events-none
                  whitespace-nowrap
                "
                >
                  {action.label}
                  <div
                    className="
                    absolute top-1/2 left-full w-0 h-0
                    border-l-4 border-l-gray-900
                    border-y-4 border-y-transparent
                    -translate-y-1/2
                  "
                  />
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Chat bubble - always visible when fullscreen chat is not active */}
      {!isFullscreenChat && (
        <div className="block">
          <motion.button
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ 
              type: "spring", 
              stiffness: 700, 
              damping: 20,
              delay: 0.1 
            }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setFullscreenChat(true);
            }}
            className="
              group fixed bottom-6 left-6 w-14 h-14
              bg-blue-500 hover:bg-blue-600
              text-white rounded-full shadow-lg
              flex items-center justify-center
              transition-all duration-200
            "
          >
            <ChatBubbleLeftIcon className="w-6 h-6" />
            
            {/* Tooltip */}
            <div
              className="
              absolute left-full ml-3 px-3 py-2
              bg-gray-900 text-white text-xs rounded-lg
              opacity-0 group-hover:opacity-100
              transition-opacity pointer-events-none
              whitespace-nowrap
            "
            >
              {t("chat")}
              <div
                className="
                absolute top-1/2 right-full w-0 h-0
                border-r-4 border-r-gray-900
                border-y-4 border-y-transparent
                -translate-y-1/2
              "
              />
            </div>
          </motion.button>
        </div>
      )}

      <motion.button
        onClick={() => setIsExpanded((o) => !o)}
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 700, damping: 20 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        className="
          group w-14 h-14 bg-cal-orange hover:bg-cal-orange-700
          text-white rounded-full shadow-lg flex items-center justify-center
          transition-all duration-300
        "
      >
        <motion.div
          animate={{ rotate: isExpanded ? 45 : 0 }}
          transition={{ duration: 0.15 }}
        >
          {isExpanded ? (
            <XMarkIcon className="w-6 h-6" />
          ) : (
            <PlusIcon className="w-6 h-6" />
          )}
        </motion.div>

        {!isExpanded && (
          <div
            className="
            absolute right-full mr-3 px-3 py-2
            bg-gray-900 text-white text-xs rounded-lg
            opacity-0 group-hover:opacity-100
            transition-opacity pointer-events-none
            whitespace-nowrap
          "
          >
            {t("quick_actions")}
            <div
              className="
              absolute top-1/2 left-full w-0 h-0
              border-l-4 border-l-gray-900
              border-y-4 border-y-transparent
              -translate-y-1/2
            "
            />
          </div>
        )}
      </motion.button>
    </div>
  );
};

export default FabMenu;

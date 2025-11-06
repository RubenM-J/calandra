import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useAuthStore } from "../store/useAuthStore";
import { memo, useState } from "react";
import { SALON } from "../constants";
import NavLink from "../components/ui/nav/NavLink";
import { useLanguage } from "../hooks/useTranslation";
import LogoutButton from "../components/ui/buttons/LogoutButton";
import { FabMenu } from "../components/FabMenu/Export";
import { useFabActions } from "../hooks/useFabActions";
import QuickAppointmentModal from "../components/Calendar/QuickAppointmentModal";
import { useProfile } from "../hooks/queries/useProfileQuery";
import { useUIStore } from "../store/useUIStore";
import { ChatHub } from "../components/ChatHub/Export";
import ChatNotificationsListener from "../components/ChatHub/ChatNotificationsListener";
import { ToastProvider } from "../contexts/ToastContext";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ location }) => {
    const ok = await useAuthStore.getState().verifySession();
    if (!ok) {
      throw redirect({
        to: "/login",
        search: {
          returnUrl: location.pathname + location.search,
        },
      });
    }
  },
  component: AuthenticatedLayout,
});

const Navigation = memo(function Navigation({ setFullscreenChat }: { setFullscreenChat: (isOpen: boolean) => void }) {
  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <nav className="flex flex-col px-4 sm:px-4 pt-3 sm:pt-3 pb-3 sm:pb-3 gap-2 sm:gap-6">
      <div className="flex flex-row justify-between items-center">
        <div className="flex flex-row items-center">
          <img
            src={SALON.logo}
            alt={t("logo")}
            className="w-7 h-7 sm:w-9 sm:h-9 rounded-full"
          />
          <span className="ml-2 sm:ml-3 nav-title text-base sm:text-[20px]">
            {SALON.name}
          </span>
        </div>

        <div className="hidden sm:flex flex-1 items-center ml-4">
          <div className="flex-1 flex justify-center">
            <ul className="flex items-center space-x-3 rounded-full p-2 nav-link list-none">
              <NavLink to="/" label={t("home")} icon="HomeIcon" />
              <NavLink
                to="/salon"
                label={t("salon")}
                icon="BuildingStorefrontIcon"
              />
              <NavLink
                to="/calendar"
                label={t("calendar")}
                icon="CalendarIcon"
              />
              <NavLink
                to="/product"
                label={t("product")}
                icon="ShoppingBagIcon"
              />
              <NavLink to="/client" label={t("client")} icon="UsersIcon" />
              <NavLink to="/reports" label="Reports" icon="ClipboardIcon" />
            </ul>
          </div>

          <ul className="flex items-center content-center space-x-3 rounded-full p-2 nav-link list-none">
            <LogoutButton />
          </ul>
        </div>

        <button
          className="sm:hidden p-2 rounded-md focus:outline-none"
          onClick={toggleMobileMenu}
          aria-label={mobileMenuOpen ? t("closeMenu") : t("openMenu")}
        >
          {mobileMenuOpen ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          )}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="sm:hidden mt-2 bg-white rounded-lg shadow-lg p-4">
          <ul className="flex flex-col space-y-3 list-none p-0 m-0">
            <NavLink to="/" label={t("home")} icon="HomeIcon" />
            <NavLink
              to="/salon"
              label={t("salon")}
              icon="BuildingStorefrontIcon"
            />
            <NavLink to="/calendar" label={t("calendar")} icon="CalendarIcon" />
            <NavLink to="/product" label={t("product")} icon="ShoppingBagIcon" />
            <NavLink to="/client" label={t("client")} icon="UsersIcon" />
            <NavLink to="/reports" label={t("reports")} icon="ClipboardIcon" />
            <li>
              <button
                onClick={() => {
                  setFullscreenChat(true);
                  setMobileMenuOpen(false);
                }}
                className="flex items-center w-full px-3 py-2 rounded-full text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <span className="ml-2">{t("chat")}</span>
              </button>
            </li>
            <li className="pt-2 list-none">
              <LogoutButton />
            </li>
          </ul>
        </div>
      )}
    </nav>
  );
});

function AuthenticatedLayout() {
  const { data: profile } = useProfile();
  const { isFullscreenChat, setFullscreenChat } = useUIStore();
  const salon = profile?.ownedSalon;
  const [isQuickModalOpen, setIsQuickModalOpen] = useState(false);

  const fabActions = useFabActions({
    onCreateAppointment: () => setIsQuickModalOpen(true),
  });

  if (isFullscreenChat) {
    return (
      <ToastProvider>
        <ChatNotificationsListener />
        <div className="h-screen flex flex-col bg-white">
          <ChatHub isFullscreen={isFullscreenChat} />
        </div>
      </ToastProvider>
    );
  }

  return (
    <ToastProvider>
      <ChatNotificationsListener />
      <div className="h-screen w-screen flex flex-col overflow-hidden">
        <Navigation setFullscreenChat={setFullscreenChat} />
        <div className="flex-1 overflow-auto px-4 pb-3">
          <Outlet />
        </div>

        <FabMenu actions={fabActions} />

        {salon && (
          <QuickAppointmentModal
            isOpen={isQuickModalOpen}
            onClose={() => setIsQuickModalOpen(false)}
            staffList={salon.staff}
          />
        )}
      </div>
    </ToastProvider>
  );
}

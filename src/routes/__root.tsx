import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { queryClient } from "../utils/queryClient";
import { useEffect } from "react";
// import DarkModeToggle from "../components/ui/buttons/DarkModeToggle";

export const Route = createRootRouteWithContext<{
  queryClient: typeof queryClient;
}>()({
  component: RootLayout,
});

// function initializeDarkMode() {
//   if (typeof window !== "undefined") {
//     document.documentElement.classList.toggle(
//       "dark",
//       localStorage.theme === "dark" ||
//         (!("theme" in localStorage) &&
//           window.matchMedia("(prefers-color-scheme: dark)").matches)
//     );
//   }
// }

function initializeDarkMode() {
  if (typeof window !== "undefined") {
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    const storedTheme = localStorage.getItem("theme");

    const shouldUseDark =
      storedTheme === "dark" || (!storedTheme && prefersDark); // Optional: you can ignore this line to *force* light on first load

    document.documentElement.classList.toggle("dark", shouldUseDark);
  }
}

function RootLayout() {
  useEffect(() => {
    initializeDarkMode();
  }, []);

  // const FloatingDarkModeToggle = () => (
  //   <div className="fixed bottom-6 right-6 z-50">
  //     <DarkModeToggle />
  //   </div>
  // );

  return (
    <div className="min-h-screen flex flex-col">
      <Outlet />
      {/* <FloatingDarkModeToggle /> */}
      <TanStackRouterDevtools />
    </div>
  );
}

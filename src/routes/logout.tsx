import { createFileRoute, redirect } from "@tanstack/react-router";
import { useAuthStore } from "../store/useAuthStore";

export const Route = createFileRoute("/logout")({
  beforeLoad: async () => {
    await useAuthStore.getState().signOut();
    throw redirect({ to: "/login", replace: true });
  },
  component: () => null,
});

import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuthStore } from "../store/useAuthStore";
import LoginForm from "../components/ui/forms/LoginForm";
import womanPortrait from "../assets/mockimages/portrait-woman-smile1.jpg";

export const Route = createFileRoute("/login")({
  beforeLoad: async () => {
    const ok = await useAuthStore.getState().verifySession();
    if (ok) throw redirect({ to: "/", replace: true });
  },
  component: LoginPage,
});

function LoginPage() {
  const { isAuthenticated, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) navigate({ to: "/", replace: true });
    clearError();
  }, [isAuthenticated, navigate, clearError]);

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-gray-50">
      <div className="flex w-full max-w-6xl min-h-[700px] bg-white rounded-2xl shadow overflow-hidden">
        <div className="w-full md:w-1/2 px-10 py-16 flex flex-col justify-center">
          <div className="w-full max-w-md mx-auto">
            <h1 className="text-3xl font-bold mb-4 text-center">
              Welcome to Calandra
            </h1>
            <p className="text-gray-600 mb-6 text-center">Login to continue</p>

            {error && (
              <p className="p-3 rounded bg-red-100 text-red-700 mb-4">
                {error.message}
              </p>
            )}

            <LoginForm />
          </div>
        </div>

        <div className="hidden md:block md:w-1/2">
          <img
            src={womanPortrait}
            alt="Login visual"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
}

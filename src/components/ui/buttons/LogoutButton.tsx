import { ArrowRightEndOnRectangleIcon } from "@heroicons/react/24/outline";
import { useNavigate } from "@tanstack/react-router";
import { useAuthStore } from "../../../store/useAuthStore";
import React from "react";

const LogoutButton: React.FC = () => {
  const navigate = useNavigate();
  const signOut = useAuthStore((s) => s.signOut);

  const handleClick = async () => {
    await signOut();
    navigate({ to: "/login", replace: true });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`
        flex items-center justify-center rounded-full transition
        bg-neutral-200 p-2 hover:scale-105
        focus-visible:outline-none focus-visible:ring
      `}
    >
      <ArrowRightEndOnRectangleIcon className="h-6 w-6 nav-icon" />
    </button>
  );
};

export default LogoutButton;

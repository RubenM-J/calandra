import React from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import * as HeroSolid from "@heroicons/react/24/solid";
import * as HeroOutline from "@heroicons/react/24/outline";

type IconName = keyof typeof HeroSolid;

interface NavLinkProps {
  to: string;
  label: string;
  icon?: IconName;
}

const NavLink: React.FC<NavLinkProps> = ({ to, label, icon }) => {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = pathname === to;

  const Icon = icon ? (isActive ? HeroSolid[icon] : HeroOutline[icon]) : null;

  return (
    <li>
      <Link
        to={to}
        aria-current={isActive ? "page" : undefined}
        className={`flex items-center justify-center rounded-full transition
                        ${
                          isActive
                            ? "bg-cal-orange py-2 px-3"
                            : "bg-neutral-200 p-2"
                        }
                    `}
      >
        {Icon && (
          <Icon
            className={`h-6 w-6 transition-transform
                            ${isActive ? "scale-110 text-neutral-100" : "nav-icon"}`}
          />
        )}

        {isActive && (
          <span className="ml-1.5 text-base font-medium text-neutral-100">
            {label}
          </span>
        )}
      </Link>
    </li>
  );
};

export default NavLink;

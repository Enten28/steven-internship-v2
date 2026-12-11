"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FiHome,
  FiBookmark,
  FiEdit3,
  FiSearch,
  FiSettings,
  FiHelpCircle,
  FiLogIn,
  FiLogOut,
} from "react-icons/fi";
import { useAuth } from "./AuthContext";

const HIDDEN_PATHS = ["/", "/choose-plan"];

const baseClass =
  "flex w-full items-center gap-[10px] border-l-4 py-5 pl-[18px] pr-4 text-left text-base text-[#032b41] transition-colors duration-150";
const itemClass = `${baseClass} cursor-pointer hover:bg-[#e1ebe8]`;
const disabledClass = `${baseClass} cursor-not-allowed border-transparent`;

export default function Sidebar() {
  const { user, ready, logout, openAuthModal } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  if (HIDDEN_PATHS.includes(pathname)) return null;

  const state = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`)
      ? "border-[#2bd97c]"
      : "border-transparent";

  const links = [
    { label: "For you", href: "/for-you", icon: <FiHome /> },
    { label: "Library", href: "/library", icon: <FiBookmark /> },
  ];

  const disabled = [
    { label: "Highlights", icon: <FiEdit3 /> },
    { label: "Search", icon: <FiSearch /> },
  ];

  return (
    <aside className="sticky top-0 flex h-screen w-[200px] shrink-0 flex-col overflow-y-auto bg-[#f7faf9] py-8">
      <Link href="/" className="block px-5 pb-8">
        <img src="/assets/logo.png" alt="Summarist" className="w-40" />
      </Link>

      <nav className="flex flex-col">
        {links.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={`${itemClass} ${state(item.href)}`}
          >
            <span className="text-[24px]">{item.icon}</span>
            {item.label}
          </Link>
        ))}
        {disabled.map((item) => (
          <span key={item.label} className={disabledClass} aria-disabled="true">
            <span className="text-[24px]">{item.icon}</span>
            {item.label}
          </span>
        ))}
      </nav>

      <div className="mt-auto flex flex-col">
        <Link href="/settings" className={`${itemClass} ${state("/settings")}`}>
          <FiSettings className="text-[24px]" />
          Settings
        </Link>
        <span className={disabledClass} aria-disabled="true">
          <FiHelpCircle className="text-[24px]" />
          Help &amp; Support
        </span>
        {ready && user ? (
          <button
            type="button"
            className={`${itemClass} border-transparent`}
            onClick={() => {
              logout();
              router.push("/");
              openAuthModal();
            }}
          >
            <FiLogOut className="text-[24px]" />
            Logout
          </button>
        ) : (
          <button
            type="button"
            className={`${itemClass} border-transparent`}
            onClick={openAuthModal}
          >
            <FiLogIn className="text-[24px]" />
            Login
          </button>
        )}
      </div>
    </aside>
  );
}
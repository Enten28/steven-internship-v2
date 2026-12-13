"use client";


import { useEffect, useState } from "react";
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
  FiMenu,
  FiX,
} from "react-icons/fi";
import { useAuth } from "./AuthContext";


const HIDDEN_PATHS = ["/", "/choose-plan"];


const FONT_SIZES = [
  { scale: 0.85, icon: 14 },
  { scale: 1, icon: 17 },
  { scale: 1.15, icon: 20 },
  { scale: 1.3, icon: 24 },
];
const FONT_SIZE_KEY = "summarist_font_size";
const DEFAULT_SIZE = 1;


const baseClass =
  "flex w-full items-center gap-[10px] border-l-4 py-5 pl-[18px] pr-4 text-left text-base text-[#032b41] transition-colors duration-150";
const itemClass = `${baseClass} cursor-pointer hover:bg-[#e1ebe8]`;
const disabledClass = `${baseClass} cursor-not-allowed border-transparent`;


function applyScale(index: number) {
  document.documentElement.style.setProperty(
    "--reader-scale",
    String(FONT_SIZES[index].scale)
  );
}


export default function Sidebar() {
  const { user, ready, logout, openAuthModal } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sizeIndex, setSizeIndex] = useState(DEFAULT_SIZE);
  const [open, setOpen] = useState(false);


  // Restore the saved text size once on load.
  useEffect(() => {
    const saved = Number(localStorage.getItem(FONT_SIZE_KEY));
    const index =
      Number.isInteger(saved) && saved >= 0 && saved < FONT_SIZES.length
        ? saved
        : DEFAULT_SIZE;
    setSizeIndex(index);
    applyScale(index);
  }, []);


  // Close the mobile menu after navigating.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);


  const changeSize = (index: number) => {
    setSizeIndex(index);
    applyScale(index);
    localStorage.setItem(FONT_SIZE_KEY, String(index));
  };


  if (HIDDEN_PATHS.includes(pathname)) return null;


  const isPlayer = pathname.startsWith("/player");


  const state = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`)
      ? "border-[#2bd97c]"
      : "border-transparent";


  const links = [
    { label: "For you", href: "/for-you", icon: <FiHome /> },
    { label: "My Library", href: "/library", icon: <FiBookmark /> },
  ];


  const disabled = [
    { label: "Highlights", icon: <FiEdit3 /> },
    { label: "Search", icon: <FiSearch /> },
  ];


  return (
    <>
      <button
        type="button"
        aria-label="Open menu"
        suppressHydrationWarning
        onClick={() => setOpen(true)}
        className="fixed right-4 top-5 z-[45] flex h-10 w-10 cursor-pointer items-center justify-center text-[24px] text-[#032b41] md:hidden"
      >
        <FiMenu />
      </button>


      {open && (
        <div
          className="fixed inset-0 z-[46] bg-black/40 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}


      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[200px] shrink-0 flex-col overflow-y-auto bg-[#f7faf9] py-8 transition-transform duration-200 md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          type="button"
          aria-label="Close menu"
          suppressHydrationWarning
          onClick={() => setOpen(false)}
          className="absolute right-3 top-3 cursor-pointer text-[22px] text-[#032b41] md:hidden"
        >
          <FiX />
        </button>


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


          {isPlayer && (
            <div className="flex items-center gap-5 border-l-4 border-transparent py-4 pl-[18px] pr-4 text-[#032b41]">
              {FONT_SIZES.map((f, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => changeSize(i)}
                  aria-label={`Text size ${i + 1}`}
                  aria-pressed={i === sizeIndex}
                  style={{ fontSize: f.icon }}
                  className={`leading-none pb-1 border-b-2 ${
                    i === sizeIndex ? "border-[#2bd97c]" : "border-transparent"
                  }`}
                >
                  Aa
                </button>
              ))}
            </div>
          )}
        </nav>


        <div
          className={`mt-auto flex flex-col ${
            isPlayer ? "pb-[170px] lg:pb-20" : ""
          }`}
        >
          <Link href="/settings" className={`${itemClass} ${state("/settings")}`}>
            <FiSettings className="text-[24px]" />
            Settings
          </Link>
          <span className={disabledClass} aria-disabled="true">
            <FiHelpCircle className="text-[24px]" />
            Help &amp; Support
          </span>
          {!isPlayer &&
            (ready && user ? (
              <button
                type="button"
                suppressHydrationWarning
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
                suppressHydrationWarning
                className={`${itemClass} border-transparent`}
                onClick={openAuthModal}
              >
                <FiLogIn className="text-[24px]" />
                Login
              </button>
            ))}
        </div>
      </aside>
    </>
  );
}
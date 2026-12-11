import Sidebar from "../components/Sidebar";
import { FiSearch } from "react-icons/fi";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <header className="flex h-20 items-center justify-end border-b border-[#e1e7ea] px-8">
          <div className="flex h-10 w-[340px] overflow-hidden rounded border border-[#e1e7ea] bg-[#f1f6f4]">
            <input
              type="text"
              placeholder="Search for books"
              className="min-w-0 flex-1 bg-transparent px-4 text-sm text-[#032b41] outline-none"
            />
            <button
              type="button"
              aria-label="Search"
              className="flex w-10 cursor-pointer items-center justify-center border-l border-[#e1e7ea] bg-white text-xl text-[#032b41]"
            >
              <FiSearch />
            </button>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
import Sidebar from "../components/Sidebar";
import SearchBar from "../components/SearchBar";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <SearchBar />
        {children}
      </div>
    </div>
  );
}
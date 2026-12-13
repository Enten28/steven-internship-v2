import { Suspense } from "react";
import Sidebar from "../components/Sidebar";


export default function ForYouLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-white">
      <Suspense fallback={<aside className="hidden w-[200px] shrink-0 border-r border-[#f1f6f4] md:block" />}>
        <Sidebar />
      </Suspense>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
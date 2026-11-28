import Sidebar from "@/components/dashboard/layout/SideNavbar";


export default function MainLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-[#f6f8fa]">
      <Sidebar/>
      <main className="min-w-0 flex-1 px-3 py-3.5 pb-24 sm:px-4 lg:px-6 lg:pb-3.5">{children}</main>
    </div>
  );
}

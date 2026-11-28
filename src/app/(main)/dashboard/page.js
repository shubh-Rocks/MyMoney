"use client";
import DashboardStatCard from "@/components/dashboard/components/DashboardStatCard";
import FormModal from "@/components/dashboard/form/FormModal";
import QuickAddCard from "@/components/dashboard/components/QuickAddCard";
import VoiceAssistanceCard from "@/components/dashboard/components/VoiceAssistanceCard";
import { useAuth } from "@/provider/AuthProvider";
import { useState, useSyncExternalStore } from "react";
import SearchBox from "@/components/dashboard/components/SearchBox";
import KanbanBoard from "@/components/dashboard/components/KanbanBoard";

function getDashboardHeader() {
  const now = new Date();
  const hours = now.getHours();
  const greeting =
    hours < 12
      ? "Good Morning"
      : hours < 16
        ? "Good Afternoon"
        : "Good Evening";
  const date = now.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return JSON.stringify([greeting, date]);
}

function getServerDashboardHeader() {
  return JSON.stringify(["", ""]);
}

function subscribeToDashboardClock(callback) {
  const intervalId = setInterval(callback, 60 * 1000);
  return () => clearInterval(intervalId);
}

export default function DashboardPage() {
  const { user: rawUser } = useAuth();
  const user = rawUser?.data.user || rawUser?.user || rawUser;
  const userName = user?.profile?.fullName || user?.name || "User";
  const [greetings, currentDate] = JSON.parse(
    useSyncExternalStore(
      subscribeToDashboardClock,
      getDashboardHeader,
      getServerDashboardHeader,
    ),
  );

  const [searchTerm, setSearchTerm] = useState("");

  return (
    <div className="min-w-0 bg-[#f6f8fa] min-h-screen px-0 py-3 sm:px-2 sm:py-6 lg:px-4">
      {/* Header Greeting Section */}
      <div className="mb-4 sm:mb-6">
        <h2 className="font-bold text-2xl sm:text-3xl text-black tracking-tight break-words">
          {greetings}, {userName}
        </h2>
        <p className="text-gray-500 text-sm sm:text-base font-serif mt-1 break-words">
          Here&apos;s what&apos;s happening with your udhaar today—{currentDate}
        </p>
      </div>

      {/* Stats Cards Section */}
      <div className="mb-6">
        <DashboardStatCard />
      </div>

      {/* Interactive Toolbar (Search, Quick Add, Voice Assistant) */}
      <div className="my-4 flex min-w-0 flex-col items-stretch gap-3 sm:my-6 sm:gap-4 lg:flex-row lg:items-center">
        <div className="w-full lg:flex-1">
          <SearchBox searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </div>
        <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:w-auto lg:flex-1">
          <QuickAddCard />
          <VoiceAssistanceCard />
        </div>
      </div>

      {/* Modal & Kanban Board */}
      <FormModal />
      <div className="w-full min-w-0">
        <KanbanBoard searchTerm={searchTerm} />
      </div>
    </div>
  );
}

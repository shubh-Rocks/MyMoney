"use client";
import React, { useEffect, useState } from "react";
import PieChartDefaultIndex from "@/components/dashboard/components/PieCharts";
import { Banknote, CreditCard, Landmark, Shield } from "lucide-react";
import { apiClient } from "@/lib/api.Client";

const RecentStatCard = () => {
  const [data, setData] = useState(null);
  const [isloading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await apiClient.paymentsMethods();
        setData(response.methods);
      } catch (error) {
        console.log("error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  if (isloading) {
    return (
      <div className="bg-white w-full rounded-2xl p-6 text-center text-gray-400 border border-gray-100 shadow-sm animate-pulse">
        Loading payment statistics...
      </div>
    );
  }

  return (
    <div className="flex w-full min-w-0 flex-col items-stretch justify-between gap-4 rounded-2xl border border-gray-100 bg-white px-3 py-4 shadow-sm sm:gap-6 sm:px-5 sm:py-5 lg:flex-row lg:items-center">
      {/* Left Section: Chart & Header */}
      <div className="flex w-full min-w-0 items-center gap-2 border-b border-gray-200 pb-3 sm:gap-3 sm:pb-4 lg:w-auto lg:border-b-0 lg:border-r-2 lg:pb-0 lg:pr-5">
        <div className="shrink-0">
          <PieChartDefaultIndex />
        </div>
        <div className="flex flex-col w-full lg:w-80 min-w-0">
          <h4 className="break-words text-base font-bold text-gray-900 sm:text-xl">
            Payment Method Breakdown
          </h4>
          <p className="mt-0.5 break-words text-xs font-medium text-gray-500 sm:text-sm">
            ₹{data?.total?.toLocaleString("en-IN") || 0} collected this month
          </p>
        </div>
      </div>

      {/* Right Section: Stats Grid */}
      <div className="grid w-full min-w-0 grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3 lg:flex-1">
        {/* UPI */}
        <div className="flex min-w-0 items-center gap-2 rounded-xl border border-gray-100 bg-gray-50 p-2 transition-colors hover:bg-gray-50 sm:gap-3 sm:p-3">
          <div className="shrink-0 rounded-lg bg-[#b89ee1]/20 p-1.5 sm:p-2.5">
            <Shield className="h-4 w-4 text-purple-700 sm:h-5 sm:w-5" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              UPI
            </span>
            <span className="break-all text-xs font-bold text-gray-900 sm:text-base">
              ₹{data?.UPI?.amount?.toLocaleString("en-IN") || 0}
            </span>
            <span className="text-[11px] font-medium text-gray-500">
              {data?.UPI?.percentages || 0}% of total
            </span>
          </div>
        </div>

        {/* CASH */}
        <div className="flex min-w-0 items-center gap-2 rounded-xl border border-gray-100 bg-gray-50 p-2 transition-colors hover:bg-gray-50 sm:gap-3 sm:p-3">
          <div className="shrink-0 rounded-lg bg-[#f1bf68]/20 p-1.5 sm:p-2.5">
            <Banknote className="h-4 w-4 text-yellow-600 sm:h-5 sm:w-5" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Cash
            </span>
            <span className="break-all text-xs font-bold text-gray-900 sm:text-base">
              ₹{data?.CASH?.amount?.toLocaleString("en-IN") || 0}
            </span>
            <span className="text-[11px] font-medium text-gray-500">
              {data?.CASH?.percentages || 0}% of total
            </span>
          </div>
        </div>

        {/* BANK TRANSFER */}
        <div className="flex min-w-0 items-center gap-2 rounded-xl border border-gray-100 bg-gray-50 p-2 transition-colors hover:bg-gray-50 sm:gap-3 sm:p-3">
          <div className="shrink-0 rounded-lg bg-[#6ad9b4]/20 p-1.5 sm:p-2.5">
            <Landmark className="h-4 w-4 text-[#296551] sm:h-5 sm:w-5" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Bank
            </span>
            <span className="break-all text-xs font-bold text-gray-900 sm:text-base">
              ₹{data?.BANK_TRANSFER?.amount?.toLocaleString("en-IN") || 0}
            </span>
            <span className="text-[11px] font-medium text-gray-500">
              {data?.BANK_TRANSFER?.percentages || 0}% of total
            </span>
          </div>
        </div>

        {/* CHEQUE */}
        <div className="flex min-w-0 items-center gap-2 rounded-xl border border-gray-100 bg-gray-50 p-2 transition-colors hover:bg-gray-50 sm:gap-3 sm:p-3">
          <div className="shrink-0 rounded-lg bg-[#f17a7a]/20 p-1.5 sm:p-2.5">
            <CreditCard className="h-4 w-4 text-rose-700 sm:h-5 sm:w-5" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Cheque
            </span>
            <span className="break-all text-xs font-bold text-gray-900 sm:text-base">
              ₹{data?.CHEQUE?.amount?.toLocaleString("en-IN") || 0}
            </span>
            <span className="text-[11px] font-medium text-gray-500">
              {data?.CHEQUE?.percentages || 0}% of total
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecentStatCard;

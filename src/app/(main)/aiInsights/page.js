"use client";

import React, { useEffect, useState } from "react";
import {
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ComposedChart,
} from "recharts";
import { Info } from "lucide-react";
import { apiClient } from "@/lib/api.Client";

export default function CashFlowChart() {
  const [timeRange, setTimeRange] = useState("30D");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [summary, setSummary] = useState(0);
  useEffect(() => {
    const fetchCashFlow = async () => {
      try {
        setLoading(true);
        setError(null);

        const range = Number(timeRange.replace("D", ""));

        const response = await apiClient.getCashFlowForecast(range);

        if (!response?.success) {
          throw new Error(
            response?.error || "Failed to fetch cash flow forecast",
          );
        }

        const forecastData = response.data;

        const actualData = forecastData.historical.dailyCollections;
        const forecast = forecastData.forecast;

        // Actual + forecast ko chart format me convert karna
        const actualChartData = actualData.map((item) => ({
          day: item.date,
          actual: item.amount,
          forecast: null,
          lower: null,
          upper: null,
        }));

        const forecastChartData = forecast.map((item) => ({
          day: item.date,
          actual: null,
          forecast: item.predictedCollection,
          lower: item.lowerBound,
          upper: item.upperBound,
        }));

        const chartData = [...actualChartData, ...forecastChartData];

        setData(chartData);

        const totalForecast = forecast.reduce(
          (sum, item) => sum + item.predictedCollection,
          0,
        );

        setSummary(totalForecast);
      } catch (err) {
        console.error("Cash flow frontend error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCashFlow();
  }, [timeRange]);
  if (loading) {
    return (
      <div className="w-full max-w-3xl p-6 bg-white rounded-3xl border border-gray-100 shadow-sm">
        <div className="h-72 flex items-center justify-center text-gray-500">
          Generating AI forecast...
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="w-full max-w-3xl p-6 bg-white rounded-3xl border border-gray-100 shadow-sm">
        <div className="h-72 flex items-center justify-center text-red-500">
          Failed to load cash flow forecast.
        </div>
      </div>
    );
  }
  return (
    <div className="mx-auto w-full min-w-0 max-w-5xl p-0 sm:p-2 lg:p-6">
      <div className="w-full space-y-2 sm:space-y-3">
        <h1 className="text-2xl font-bold sm:text-4xl">AI INSIGHT</h1>
        <p className="text-sm font-medium text-gray-500 sm:text-base">
          Understand your business, predict collections, and take smarter
          actions.
        </p>
      </div>

      <div className="mx-auto mt-5 w-full min-w-0 rounded-2xl border border-gray-100 bg-white p-3 font-sans shadow-sm sm:mt-8 sm:rounded-3xl sm:p-5 lg:mt-10 lg:p-6">
        {/* Header Section */}
        <div className="mb-3 flex min-w-0 flex-col items-stretch gap-3 sm:mb-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-lg font-bold tracking-tight text-gray-900 sm:text-xl">
              Cash Flow Forecast
            </h2>
            <p className="mt-0.5 break-words text-xs text-gray-500 sm:text-sm">
              Expected collections based on active loans and historical payment
              behavior.
            </p>
          </div>

          {/* Time Toggle Buttons */}
          <div className="grid w-full grid-cols-3 gap-1 rounded-xl bg-gray-100 p-1 text-sm font-medium text-gray-600 sm:w-auto sm:shrink-0 sm:rounded-full">
            {["30D", "60D", "90D"].map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`rounded-lg px-2 py-2 transition-all sm:rounded-full sm:px-4 sm:py-1.5 ${
                  timeRange === range
                    ? "bg-white text-gray-900 shadow-sm"
                    : "hover:text-gray-900 text-gray-500"
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="my-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-600 sm:my-6 sm:gap-x-6 sm:text-sm">
          <div className="flex items-center gap-2">
            <span className="w-3 h-0.5 bg-emerald-600 inline-block rounded-full"></span>
            <span>Actual Collection</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-0.5 border-t-2 border-dashed border-sky-600 inline-block"></span>
            <span>AI Forecast</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-2 bg-sky-100 inline-block rounded-sm"></span>
            <span>Forecast Range</span>
          </div>
        </div>

        {/* Chart Component */}
        <div className="h-56 w-full min-w-0 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={data}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#F3F4F6"
              />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#9CA3AF", fontSize: 10 }}
                minTickGap={16}
                dy={10}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#9CA3AF", fontSize: 10 }}
                tickFormatter={(value) => `₹${value / 1000}K`}
                domain={[0, 12000]}
                ticks={[0, 3000, 6000, 9000, 12000]}
              />
              <Tooltip />

              {/* Shaded Range Area (Confidence Interval) */}
              <Area
                type="monotone"
                dataKey="upper"
                stroke="none"
                fill="#E0F2FE"
                fillOpacity={0.6}
              />
              <Area
                type="monotone"
                dataKey="lower"
                stroke="none"
                fill="#FFFFFF"
                fillOpacity={1}
              />

              {/* Actual Collection Area Fill & Line */}
              <Area
                type="monotone"
                dataKey="actual"
                stroke="#059669"
                strokeWidth={2.5}
                fill="url(#actualGradient)"
              />

              {/* AI Forecast Dashed Line */}
              <Line
                type="monotone"
                dataKey="forecast"
                stroke="#0284C7"
                strokeWidth={2.5}
                strokeDasharray="4 4"
                dot={false}
              />

              {/* Gradient Definition */}
              <defs>
                <linearGradient id="actualGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                </linearGradient>
              </defs>
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Footer Insight */}
        <div className="mt-4 flex items-start justify-between gap-2 border-t border-gray-100 pt-3 text-xs text-gray-700 sm:mt-6 sm:items-center sm:pt-4 sm:text-sm">
          <span className="min-w-0 break-words">
            AI expects approximately{" "}
            <strong className="text-gray-900 font-semibold">₹2.14L</strong> in
            collections over the next 30 days.
          </span>
          <Info className="w-4 h-4 text-gray-400 cursor-pointer" />
        </div>
      </div>
    </div>
  );
}

import { IndianRupeeIcon } from "lucide-react";
import React from "react";

const StatCard = ({
  title,
  amount,
  subtitle,
  icon,
  iconBg,
  textColor = "text-slate-900",
  cardBg = "bg-white",
  border = "border",
  borderColor = "border-slate-200",
}) => {
  return (
    <div
      className={`${cardBg} ${border} ${borderColor} min-w-0 rounded-2xl p-3 shadow-sm flex flex-col justify-between w-full min-h-36 sm:h-44 sm:rounded-3xl sm:p-6`}
    >
      <div
        className={`w-12 h-12 rounded-2xl flex items-center justify-center ${iconBg}`}
      >
        {icon}
      </div>

      <div>
        <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
        <h3 className={`text-2xl font-bold flex items-center ${textColor}`}>
          <IndianRupeeIcon size={17} className="mr-0.5 shrink-0 sm:h-5 sm:w-5" />
          <span className="min-w-0 break-all text-lg sm:text-2xl">{Number(amount).toLocaleString("en-IN")}</span>
        </h3>
      </div>

      {subtitle && (
        <p className="mt-2 break-words text-[10px] font-medium leading-snug text-slate-400 sm:text-xs">{subtitle}</p>
      )}
    </div>
  );
};

export default StatCard;

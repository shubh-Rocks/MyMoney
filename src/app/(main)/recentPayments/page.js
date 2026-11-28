import RecentPayment from "@/components/dashboard/components/RecentPayment";

export default function RecentPaymentsPage() {
  return (
    <div className="min-w-0">
      <div className="flex flex-col gap-2 py-2 sm:gap-3 sm:py-3">
        <h2 className="break-words text-xl font-bold sm:text-2xl">Recent Payments</h2>
        <p className="text-sm text-gray-500 sm:text-base">
          Every payments your borrower have made, tracked and reconciled
          automatically
        </p>
        <RecentPayment />
      </div>
    </div>
  );
}

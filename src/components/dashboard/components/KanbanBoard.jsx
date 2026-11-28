import React, { useEffect, useState } from "react";
import KanbanColumn from "./KanbanColumn";
import { apiClient } from "@/lib/api.Client";
import { date } from "zod";

export default function KanbanBoard({ searchTerm = "" }) {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  const search = searchTerm.trim().toLowerCase();
  const filteredBorrower = loans.filter((loan) => {
    if (search === "") {
      return true;
    }

    const borrowerName = loan.borrowerName?.toLowerCase() || "";

    return borrowerName.startsWith(search);
  });

  useEffect(() => {
    async function fetchLoans() {
      try {
        const response = await apiClient.getBorrower();
        const borrowers = response.borrowers;

        const today = new Date();
        today.setHours(0, 0, 0, 0); // Time reset karke sirf date compare karein

        const formattedLoans = borrowers.flatMap((borrower) =>
          borrower.loans.map((loan) => {
            let currentStatus = loan.status;

            // Agar loan PAID nahi hai aur due date nikal chuki hai, toh automatic OVERDUE mark karein
            if (currentStatus !== "PAID" && loan.dueDate) {
              const dueDateObj = new Date(loan.dueDate);
              dueDateObj.setHours(0, 0, 0, 0);

              if (dueDateObj < today) {
                currentStatus = "OVERDUE";
              }
            }

            return {
              ...loan,
              status: currentStatus, // Updated status assign karein
              borrowerId: borrower.id,
              borrowerName: borrower.name,
              phone: borrower.phone,
            };
          }),
        );

        setLoans(formattedLoans);
      } catch (error) {
        console.error("Error fetching loans", error);
      } finally {
        setLoading(false);
      }
    }

    fetchLoans();
  }, []);

  const handleDragStart = (e, id) => {
    if (!id) {
      console.error(" Error: Trying to drag a card with undefined ID!");
      return;
    }
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(id));
  };

  // 2. Drag Over
  const handleDragOver = (e) => {
    e.preventDefault();
  };

  // 3. Drop: Safe ID extraction and API call
  const handleDrop = async (e, targetColumnKey) => {
    e.preventDefault();

    const rawId = e.dataTransfer.getData("text/plain");
    const loanId = Number(rawId);

    if (!loanId || isNaN(loanId)) {
      console.error("Invalid Loan ID detected during drop:", rawId);
      alert("Error: Could not identify the dragged loan.");
      return;
    }

    const draggedLoan = loans.find((l) => l.id === loanId);
    if (!draggedLoan) {
      console.error("Loan not found in state array for ID:", loanId);
      return;
    }

    if (draggedLoan.status === "PAID") {
      alert("Settled loans cannot be moved!");
      return;
    }

    if (draggedLoan.status === "OVERDUE" && targetColumnKey === "pending") {
      alert("Overdue loans can only be marked as Paid, not back to Pending!");
      return;
    }

    let newBackendStatus = draggedLoan.status;
    if (targetColumnKey === "paid") {
      newBackendStatus = "PAID";
    } else if (targetColumnKey === "pending") {
      newBackendStatus = "ACTIVE";
    } else if (targetColumnKey === "overdue") {
      newBackendStatus = "OVERDUE";
    }

    if (newBackendStatus === draggedLoan.status) return;

    setLoans((prevLoans) =>
      prevLoans.map((loan) =>
        loan.id === loanId ? { ...loan, status: newBackendStatus } : loan,
      ),
    );

    try {
      if (targetColumnKey === "paid") {
        const response = await apiClient.loanSettlement(loanId, "CASH");
      }
    } catch (error) {
      console.error("Error updating loan status:", error);
      alert("Failed to update status. Reverting changes...");
    }
  };

  // Column ki list aur styling configuration
  const columns = [
    {
      key: "pending",
      title: "Pending",
      bgHeader: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      key: "overdue",
      title: "Overdue",
      bgHeader: "bg-rose-50 text-rose-700 border-rose-200",
    },
    {
      key: "paid",
      title: "Paid",
      bgHeader: "bg-teal-50 text-teal-700 border-teal-200",
    },
  ];

  return (
    <div className="min-w-0 rounded-2xl bg-slate-50 p-3 sm:p-5 lg:p-6">
      <div className="mb-4 flex flex-col items-start justify-between gap-2 sm:mb-6 sm:flex-row sm:items-center">
        <h2 className="text-xl font-bold text-slate-800">Loan Board</h2>
        <span className="flex items-center gap-1 text-xs text-slate-500 sm:text-sm">
          ↕ Drag a card to update status
        </span>
      </div>

      {/* Columns Grid */}
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5">
        {columns.map((col) => (
          <KanbanColumn
            key={col.key}
            column={col}
            loans={filteredBorrower}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          />
        ))}
      </div>
    </div>
  );
}

"use client";

import React from "react";
import { CreditCard, Download } from "lucide-react";
import {
  PageHeader,
  AppCard,
  AppBadge,
  AppButton,
  AppTable,
  AppEmptyState,
} from "@/components/ui/ui-design-system";
import { toast } from "sonner";

interface PaymentItem {
  id: string;
  bookingId: string;
  bookingNumber: string;
  venueTitle: string;
  transactionId: string;
  amount: number;
  provider: string;
  paymentStatus: string;
  createdAt: string;
}

interface CustomerPaymentsClientProps {
  payments: PaymentItem[];
}

export function CustomerPaymentsClient({ payments }: CustomerPaymentsClientProps) {
  const totalSpent = payments
    .filter((p) => p.paymentStatus === "PAID")
    .reduce((sum, p) => sum + p.amount, 0);

  const handleExportCSV = () => {
    const csvRows = [
      ["Transaction Ref", "Booking Ref", "Venue", "Provider", "Amount ($)", "Status", "Date"],
      ...payments.map((p) => [
        p.transactionId,
        p.bookingNumber,
        `"${p.venueTitle}"`,
        p.provider,
        p.amount,
        p.paymentStatus,
        new Date(p.createdAt).toLocaleDateString(),
      ]),
    ];
    const blob = new Blob([csvRows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Customer_Payment_History_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    toast.success("Payment Statement Exported!");
  };

  const columns = [
    {
      header: "Transaction Ref",
      accessorKey: "transactionId" as keyof PaymentItem,
      cell: (item: PaymentItem) => <span className="font-mono text-xs font-bold text-[#111111]">{item.transactionId}</span>,
    },
    {
      header: "Booking Ref",
      accessorKey: "bookingNumber" as keyof PaymentItem,
      cell: (item: PaymentItem) => <AppBadge variant="primary" className="text-[10px]">{item.bookingNumber}</AppBadge>,
    },
    {
      header: "Venue Space",
      accessorKey: "venueTitle" as keyof PaymentItem,
      cell: (item: PaymentItem) => <span className="font-bold text-[#111111]">{item.venueTitle}</span>,
    },
    {
      header: "Payment Gateway",
      accessorKey: "provider" as keyof PaymentItem,
      cell: (item: PaymentItem) => <span className="text-[#6B7280] uppercase font-bold text-[10px]">{item.provider}</span>,
    },
    {
      header: "Amount",
      accessorKey: "amount" as keyof PaymentItem,
      cell: (item: PaymentItem) => <span className="font-extrabold text-[#111111] text-sm">${item.amount}</span>,
    },
    {
      header: "Status",
      accessorKey: "paymentStatus" as keyof PaymentItem,
      cell: (item: PaymentItem) => (
        <AppBadge variant={item.paymentStatus === "PAID" ? "success" : "warning"}>
          {item.paymentStatus}
        </AppBadge>
      ),
    },
    {
      header: "Date",
      accessorKey: "createdAt" as keyof PaymentItem,
      cell: (item: PaymentItem) => <span className="text-[#6B7280]">{new Date(item.createdAt).toLocaleDateString()}</span>,
    },
  ];

  return (
    <div className="space-y-8 text-[#111111]">
      <PageHeader
        eyebrow="Billing & Receipts"
        title={`Payment History (${payments.length})`}
        description="Review transaction receipts and financial statements for your venue reservations."
        actions={
          payments.length > 0 && (
            <AppButton variant="outline" onClick={handleExportCSV} className="gap-2">
              <Download className="h-4 w-4" /> Download Statement CSV
            </AppButton>
          )
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <AppCard className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">Total Investment</span>
          <p className="text-3xl font-extrabold text-[#111111]">${totalSpent.toFixed(2)}</p>
        </AppCard>
        <AppCard className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">Completed Transactions</span>
          <p className="text-3xl font-extrabold text-[#111111]">
            {payments.filter((p) => p.paymentStatus === "PAID").length} Receipts
          </p>
        </AppCard>
      </div>

      {payments.length === 0 ? (
        <AppEmptyState
          icon={CreditCard}
          title="No Transactions Found"
          description="You haven't completed any venue payments yet. Invoices and receipts will be recorded here automatically."
        />
      ) : (
        <AppTable
          columns={columns}
          data={payments}
          keyExtractor={(item) => item.id}
        />
      )}
    </div>
  );
}

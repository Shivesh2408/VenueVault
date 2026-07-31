"use client";

import React from "react";
import { LucideIcon, ArrowUpRight, ArrowDownRight, Sparkles } from "lucide-react";

/* ==========================================================================
   1. BUTTON COMPONENT
   Height: 48px (h-12), Radius: 14px (rounded-[14px])
   ========================================================================== */
interface AppButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "gold" | "danger" | "success" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  children: React.ReactNode;
}

export function AppButton({
  variant = "primary",
  isLoading = false,
  children,
  className = "",
  disabled,
  ...props
}: AppButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center font-bold text-xs sm:text-sm rounded-[14px] transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none select-none cursor-pointer h-12 px-6 shadow-sm";

  const variants = {
    primary: "bg-[#111111] text-white hover:bg-black shadow-[0_4px_14px_rgba(0,0,0,0.12)]",
    secondary: "bg-white text-[#111111] border border-gray-300 hover:bg-gray-50",
    gold: "bg-[#D4A93A] text-black hover:bg-[#C89B2A] font-bold shadow-[0_4px_14px_rgba(212,169,58,0.2)]",
    outline: "bg-white text-[#111111] border border-gray-300 hover:bg-gray-50",
    danger: "bg-red-600 text-white hover:bg-red-700 shadow-[0_4px_14px_rgba(220,38,38,0.2)]",
    success: "bg-emerald-600 text-white hover:bg-emerald-700 shadow-[0_4px_14px_rgba(5,150,105,0.2)]",
    ghost: "bg-transparent text-gray-600 hover:bg-gray-100 hover:text-[#111111] border-none shadow-none",
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4 text-current" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          Loading...
        </span>
      ) : (
        children
      )}
    </button>
  );
}

/* ==========================================================================
   2. CARD COMPONENT
   Radius: 20px (rounded-[20px]), Border: #E5E7EB, Shadow: 0 8px 30px rgba(0,0,0,.06)
   ========================================================================== */
interface AppCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hoverable?: boolean;
}

export function AppCard({ children, hoverable = true, className = "", ...props }: AppCardProps) {
  return (
    <div
      className={`bg-white border border-[#E5E7EB] rounded-[20px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.06)] ${
        hoverable ? "hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(0,0,0,0.08)] transition-all duration-300" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

/* ==========================================================================
   3. STAT CARD COMPONENT
   ========================================================================== */
interface AppStatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  change?: string;
  isPositive?: boolean;
  icon?: LucideIcon;
}

export function AppStatCard({ title, value, subtitle, change, isPositive, icon: Icon }: AppStatCardProps) {
  return (
    <AppCard className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">{title}</span>
        {Icon && (
          <div className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-[#FAFAFA] border border-[#E5E7EB] text-[#111111]">
            <Icon className="h-5 w-5 text-[#D4A93A]" />
          </div>
        )}
      </div>

      <div className="flex items-baseline justify-between">
        <span className="text-3xl font-extrabold text-[#111111] tracking-tight">{value}</span>
        {change && (
          <span
            className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full border ${
              isPositive !== false
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-red-50 text-red-700 border-red-200"
            }`}
          >
            {isPositive !== false ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {change}
          </span>
        )}
      </div>

      {subtitle && <p className="text-xs text-[#6B7280] font-medium border-t border-[#E5E7EB] pt-3">{subtitle}</p>}
    </AppCard>
  );
}

/* ==========================================================================
   4. PAGE HEADER COMPONENT
   ========================================================================== */
interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E7EB] pb-6">
      <div className="space-y-1">
        {eyebrow && (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#D4A93A]">
            <Sparkles className="h-3.5 w-3.5" /> {eyebrow}
          </span>
        )}
        <h1 className="text-3xl font-extrabold tracking-tight text-[#111111]">{title}</h1>
        {description && <p className="text-xs sm:text-sm text-[#6B7280] font-medium">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </div>
  );
}

/* ==========================================================================
   5. UNIFIED TABLE COMPONENT
   ========================================================================== */
interface Column<T> {
  header: string;
  accessorKey?: keyof T;
  cell?: (item: T) => React.ReactNode;
  className?: string;
}

interface AppTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (item: T) => string;
  emptyMessage?: string;
}

export function AppTable<T>({
  columns,
  data,
  keyExtractor,
  emptyMessage = "No records found.",
}: AppTableProps<T>) {
  return (
    <div className="overflow-hidden border border-[#E5E7EB] bg-white rounded-[20px] shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#FAFAFA] border-b border-[#E5E7EB] text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
              {columns.map((col, idx) => (
                <th key={idx} className={`py-4 px-6 ${col.className || ""}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB] text-xs font-medium text-[#111111]">
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-12 text-center text-[#6B7280] italic">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr key={keyExtractor(item)} className="hover:bg-[#FAFAFA]/70 transition-colors">
                  {columns.map((col, idx) => (
                    <td key={idx} className={`py-4 px-6 ${col.className || ""}`}>
                      {col.cell ? col.cell(item) : col.accessorKey ? String(item[col.accessorKey] ?? "") : null}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ==========================================================================
   6. EMPTY STATE COMPONENT
   ========================================================================== */
interface AppEmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function AppEmptyState({ icon: Icon, title, description, action }: AppEmptyStateProps) {
  return (
    <AppCard hoverable={false} className="text-center py-16 space-y-5 max-w-lg mx-auto">
      {Icon && (
        <div className="flex h-16 w-16 items-center justify-center rounded-[20px] bg-[#FAFAFA] border border-[#E5E7EB] text-[#111111] mx-auto">
          <Icon className="h-8 w-8 text-[#D4A93A]" />
        </div>
      )}
      <div className="space-y-1">
        <h3 className="text-xl font-bold text-[#111111]">{title}</h3>
        <p className="text-xs sm:text-sm text-[#6B7280] font-medium leading-relaxed max-w-md mx-auto">
          {description}
        </p>
      </div>
      {action && <div className="pt-2">{action}</div>}
    </AppCard>
  );
}

/* ==========================================================================
   7. BADGE COMPONENT
   ========================================================================== */
interface AppBadgeProps {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "success" | "warning" | "danger" | "outline";
  className?: string;
}

export function AppBadge({ children, variant = "primary", className = "" }: AppBadgeProps) {
  const variants = {
    primary: "bg-[#111111] text-white border-transparent",
    secondary: "bg-[#FAFAFA] text-[#111111] border-[#E5E7EB]",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    warning: "bg-amber-50 text-amber-700 border-amber-200",
    danger: "bg-red-50 text-red-700 border-red-200",
    outline: "bg-white text-[#6B7280] border-[#E5E7EB]",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] sm:text-xs font-bold uppercase tracking-wider select-none ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

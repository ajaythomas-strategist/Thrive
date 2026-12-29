"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { useThrive } from "@/lib/data/store";
import type { FinancialEntry, FinancialEntryType } from "@/types/domain";
import { todayISO } from "@/lib/utils";
import { GlassModal } from "@/components/motion/primitives";
import { Button, Field, Input, Select } from "@/components/ui/glass";

export function FinancialEntryModal({
  open,
  onClose,
  segment,
  entityId,
  entityLabel,
  defaultType = "payment",
}: {
  open: boolean;
  onClose: () => void;
  segment: FinancialEntry["segment"];
  entityId: string;
  entityLabel: string;
  defaultType?: FinancialEntryType;
}) {
  const { addFinancialEntry, data } = useThrive();
  const [type, setType] = useState<FinancialEntryType>(defaultType);
  const [category, setCategory] = useState(
    defaultType === "payment" ? "Installment Payment" : "Trainer Fee"
  );
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(todayISO());
  const [mode, setMode] = useState<FinancialEntry["mode"]>("NEFT/RTGS");
  const [note, setNote] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!numeric || numeric <= 0) {
      toast.error("Please enter a valid positive amount");
      return;
    }
    addFinancialEntry({
      segment,
      entityId,
      entityLabel,
      type,
      category: category.trim() || (type === "payment" ? "Payment" : "Expense"),
      amount: numeric,
      date,
      mode,
      note: note.trim() || undefined,
    });
    toast.success(
      type === "payment" ? "Payment recorded — profit updated!" : "Expense logged — margin updated!"
    );
    setAmount("");
    setNote("");
    onClose();
  };

  return (
    <GlassModal
      open={open}
      onClose={onClose}
      title={type === "payment" ? "Record Payment Received" : "Log Expense"}
      subtitle={`${entityLabel} • Currency: ${data.settings.currency}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-900/6 p-1">
          <button
            type="button"
            onClick={() => {
              setType("payment");
              setCategory("Installment Payment");
            }}
            className={`cursor-pointer rounded-xl py-2 text-xs font-bold transition-all ${
              type === "payment"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            + Payment Received
          </button>
          <button
            type="button"
            onClick={() => {
              setType("expense");
              setCategory("Trainer Fee");
            }}
            className={`cursor-pointer rounded-xl py-2 text-xs font-bold transition-all ${
              type === "expense"
                ? "bg-rose-600 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            − Expense
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Amount (INR base)">
            <Input
              type="number"
              min="1"
              placeholder="e.g. 65000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </Field>
          <Field label="Date">
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </Field>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Category">
            <Input
              placeholder={type === "payment" ? "Advance / Final" : "Trainer / Travel / Stay"}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </Field>
          <Field label="Mode">
            <Select
              value={mode}
              onChange={(e) => setMode(e.target.value as FinancialEntry["mode"])}
            >
              <option value="NEFT/RTGS">NEFT/RTGS</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Razorpay">Razorpay</option>
              <option value="Card">Card</option>
              <option value="Cash">Cash</option>
            </Select>
          </Field>
        </div>

        <Field label="Note (optional)">
          <Input
            placeholder="Invoice #, UTR, or expense detail"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="gradient"
            gradientClass={
              type === "payment"
                ? "from-emerald-600 to-teal-500"
                : "from-rose-600 to-pink-600"
            }
          >
            {type === "payment" ? "Save Payment" : "Save Expense"}
          </Button>
        </div>
      </form>
    </GlassModal>
  );
}

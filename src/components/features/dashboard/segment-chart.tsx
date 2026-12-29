"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { formatMoney } from "@/lib/utils";
import type { CurrencyCode } from "@/types/domain";

export interface SegmentChartRow {
  name: string;
  _1_Revenue: number;
  _2_Expenses: number;
  _3_Profit: number;
}

export default function SegmentFinancialChart({
  data,
  currency,
}: {
  data: SegmentChartRow[];
  currency: CurrencyCode;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} barGap={6} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <XAxis
          dataKey="name"
          tick={{ fill: "#5C6D64", fontSize: 12, fontWeight: 500 }}
          axisLine={{ stroke: "#ECE8DE" }}
          tickLine={false}
          dy={6}
        />
        <YAxis
          tickFormatter={(v) => formatMoney(Number(v), currency, true)}
          tick={{ fill: "#75847B", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={60}
        />
        <Tooltip
          cursor={{ fill: "rgba(23, 76, 60, 0.04)", radius: 8 }}
          formatter={(val) => formatMoney(Number(val), currency)}
          contentStyle={{
            background: "#FFFFFF",
            borderRadius: "14px",
            border: "1px solid #E8E5DA",
            boxShadow: "0 12px 30px -10px rgba(23,44,39,0.14)",
            fontSize: "12px",
          }}
        />
        <Bar dataKey="_1_Revenue" name="Revenue" fill="#174C3C" radius={[6, 6, 0, 0]} maxBarSize={26} />
        <Bar dataKey="_2_Expenses" name="Expenses" fill="#D97745" radius={[6, 6, 0, 0]} maxBarSize={26} />
        <Bar dataKey="_3_Profit" name="Profit" fill="#D5A642" radius={[6, 6, 0, 0]} maxBarSize={26} />
      </BarChart>
    </ResponsiveContainer>
  );
}

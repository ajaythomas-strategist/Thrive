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

export interface CampaignChartRow {
  name: string;
  _1_Leads: number;
  _2_Conversions: number;
  Spent: number;
}

export default function CampaignPerformanceChart({
  data,
}: {
  data: CampaignChartRow[];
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
          tick={{ fill: "#75847B", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={40}
        />
        <Tooltip
          cursor={{ fill: "rgba(23, 76, 60, 0.04)", radius: 8 }}
          contentStyle={{
            background: "#FFFFFF",
            borderRadius: "14px",
            border: "1px solid #E8E5DA",
            boxShadow: "0 12px 30px -10px rgba(23,44,39,0.14)",
            fontSize: "12px",
          }}
        />
        <Bar dataKey="_1_Leads" name="Leads" fill="#D97745" radius={[6, 6, 0, 0]} maxBarSize={32} />
        <Bar dataKey="_2_Conversions" name="Conversions" fill="#174C3C" radius={[6, 6, 0, 0]} maxBarSize={32} />
      </BarChart>
    </ResponsiveContainer>
  );
}

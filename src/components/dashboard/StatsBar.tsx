"use client";

import {
  Building2,
  Phone,
  CircleDot,
  CheckCircle2,
  MessageSquare,
} from "lucide-react";

interface StatsBarProps {
  total: number;
  withPhone: number;
  newCount: number;
  contactedCount: number;
  completedCount: number;
}

export function StatsBar({
  total,
  withPhone,
  newCount,
  contactedCount,
  completedCount,
}: StatsBarProps) {
  if (total === 0) return null;

  const stats = [
    {
      label: "Total Found",
      value: total,
      icon: Building2,
    },
    {
      label: "With Phone",
      value: withPhone,
      icon: Phone,
    },
    {
      label: "New",
      value: newCount,
      icon: CircleDot,
    },
    {
      label: "Contacted",
      value: contactedCount,
      icon: MessageSquare,
    },
    {
      label: "Completed",
      value: completedCount,
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 animate-slide-up">
      {stats.map((stat) => (
        <div key={stat.label} className="glass rounded-xl px-4 py-3">
          <div className="flex items-center gap-2 mb-1">
            <stat.icon className="h-3.5 w-3.5 text-white/20" />
            <span className="text-[10px] text-white/30 uppercase tracking-wider font-medium">
              {stat.label}
            </span>
          </div>
          <p className="text-2xl font-bold text-white">{stat.value}</p>
        </div>
      ))}
    </div>
  );
}

"use client";

import React from "react";
import { Sprout, CheckCircle2 } from "lucide-react";

interface GrowthRingsProps {
  attendanceRate: number; // e.g. 80 for 80%
  assignmentRate: number; // e.g. 60 for 60%
  examCompleted: boolean;
  size?: number;
}

export default function GrowthRings({
  attendanceRate = 0,
  assignmentRate = 0,
  examCompleted = false,
  size = 200,
}: GrowthRingsProps) {
  // Normalize rates between 0 and 100
  const att = Math.min(100, Math.max(0, attendanceRate));
  const ass = Math.min(100, Math.max(0, assignmentRate));
  const examValue = examCompleted ? 100 : 0;

  const center = size / 2;
  const strokeWidth = 10;
  
  // Radius of concentric rings
  const r1 = center - strokeWidth * 2; // Outer Ring (Attendance)
  const r2 = r1 - strokeWidth - 6;      // Middle Ring (Assignments)
  const r3 = r2 - strokeWidth - 6;      // Center Ring (Exams)

  // Circumferences
  const c1 = 2 * Math.PI * r1;
  const c2 = 2 * Math.PI * r2;
  const c3 = 2 * Math.PI * r3;

  // DashOffsets
  const offset1 = c1 - (att / 100) * c1;
  const offset2 = c2 - (ass / 100) * c2;
  const offset3 = c3 - (examValue / 100) * c3;

  const allDone = att >= 75 && ass >= 100 && examCompleted;

  return (
    <div className="flex flex-col items-center p-6 bg-card border border-card-border rounded-2xl shadow-md">
      <div className="relative" style={{ width: size, height: size }}>
        {/* SVG concentric circles */}
        <svg width={size} height={size} className="-rotate-90">
          {/* Background tracks */}
          <circle
            cx={center}
            cy={center}
            r={r1}
            fill="transparent"
            stroke="#1c1917"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={center}
            cy={center}
            r={r2}
            fill="transparent"
            stroke="#1c1917"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={center}
            cy={center}
            r={r3}
            fill="transparent"
            stroke="#1c1917"
            strokeWidth={strokeWidth}
          />

          {/* Active progress rings */}
          {/* Ring 1: Attendance (Forest Green) */}
          <circle
            cx={center}
            cy={center}
            r={r1}
            fill="transparent"
            stroke="#2e5a44"
            strokeWidth={strokeWidth}
            strokeDasharray={c1}
            strokeDashoffset={offset1}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />

          {/* Ring 2: Assignments (Sun-Baked Wheat) */}
          <circle
            cx={center}
            cy={center}
            r={r2}
            fill="transparent"
            stroke="#d4a373"
            strokeWidth={strokeWidth}
            strokeDasharray={c2}
            strokeDashoffset={offset2}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />

          {/* Ring 3: Exam (Muted Sage) */}
          <circle
            cx={center}
            cy={center}
            r={r3}
            fill="transparent"
            stroke="#84a98c"
            strokeWidth={strokeWidth}
            strokeDasharray={c3}
            strokeDashoffset={offset3}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Central Sprout Hub */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {allDone ? (
            <div className="flex flex-col items-center justify-center text-secondary animate-pulse">
              <CheckCircle2 className="h-10 w-10" />
              <span className="text-[10px] uppercase font-bold tracking-wider mt-1 text-secondary">
                Certified
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-text-muted">
              <Sprout className={`h-10 w-10 ${att > 0 ? "text-primary" : "text-text-muted"}`} />
              <span className="text-[9px] uppercase font-bold tracking-widest mt-1">
                Growing
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="grid grid-cols-3 gap-4 w-full mt-6 text-center text-xs">
        <div className="flex flex-col items-center border-r border-card-border">
          <div className="flex items-center space-x-1.5 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-primary block" />
            <span className="text-text-muted font-medium">Attend.</span>
          </div>
          <span className="font-bold text-foreground text-sm">{Math.round(att)}%</span>
          <span className="text-[10px] text-text-muted">(Req: 75%)</span>
        </div>
        
        <div className="flex flex-col items-center border-r border-card-border">
          <div className="flex items-center space-x-1.5 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-wheat block" />
            <span className="text-text-muted font-medium">Assign.</span>
          </div>
          <span className="font-bold text-foreground text-sm">{Math.round(ass)}%</span>
          <span className="text-[10px] text-text-muted">(Req: 100%)</span>
        </div>

        <div className="flex flex-col items-center">
          <div className="flex items-center space-x-1.5 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-secondary block" />
            <span className="text-text-muted font-medium">Exam</span>
          </div>
          <span className="font-bold text-foreground text-sm">
            {examCompleted ? "Passed" : "Pending"}
          </span>
          <span className="text-[10px] text-text-muted">(Req: 40%)</span>
        </div>
      </div>
    </div>
  );
}

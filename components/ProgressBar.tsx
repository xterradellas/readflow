import React from 'react';

interface ProgressBarProps {
  label: string;
  value: number; // percentage
  colorClass?: string;
  bgClass?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ 
  label, 
  value, 
  colorClass = "bg-violet-500",
  bgClass = "bg-slate-100"
}) => {
  return (
    <div className="mb-4 last:mb-0">
      <div className="flex justify-between text-sm font-medium mb-1.5">
        <span className="text-slate-700">{label}</span>
        <span className="text-slate-900">{value}%</span>
      </div>
      <div className={`w-full h-2.5 rounded-full overflow-hidden ${bgClass}`}>
        <div 
          className={`h-full rounded-full ${colorClass} transition-all duration-700 ease-out`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
};
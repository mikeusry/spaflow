'use client';

import { Card } from 'flowbite-react';

interface MonthlyProgressChartProps {
  currentRevenue: number;
  monthlyGoal: number;
  daysInMonth: number;
  daysPassed: number;
}

export default function MonthlyProgressChart({
  currentRevenue,
  monthlyGoal,
  daysInMonth,
  daysPassed
}: MonthlyProgressChartProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  // Calculate percentages
  const revenuePercent = Math.min((currentRevenue / monthlyGoal) * 100, 100);
  const timePercent = (daysPassed / daysInMonth) * 100;
  const expectedRevenue = (monthlyGoal * timePercent) / 100;
  const onTrack = currentRevenue >= expectedRevenue;

  // Create chart data points (simplified daily progress)
  const chartWidth = 300;
  const chartHeight = 120;
  const padding = 20;
  const actualWidth = chartWidth - (padding * 2);
  const actualHeight = chartHeight - (padding * 2);

  // Generate simulated daily data points for the chart
  const dailyTarget = monthlyGoal / daysInMonth;
  const progressPoints: string[] = [];
  const targetLine = `M${padding},${chartHeight - padding} L${chartWidth - padding},${padding}`;

  // Create progress line (simplified - showing current progress as a curve)
  for (let day = 0; day <= daysPassed; day++) {
    const x = padding + (day / daysInMonth) * actualWidth;
    const expectedY = chartHeight - padding - (day * dailyTarget / monthlyGoal) * actualHeight;
    const actualProgress = (currentRevenue / monthlyGoal) * (day / daysPassed);
    const y = chartHeight - padding - (actualProgress * actualHeight);

    if (day === 0) {
      progressPoints.push(`M${x},${y}`);
    } else {
      progressPoints.push(`L${x},${y}`);
    }
  }

  const progressLine = progressPoints.join(' ');

  return (
    <Card>
      <div className="space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Monthly Progress Chart
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Revenue vs Target Progress
            </p>
          </div>
          <div className={`px-2 py-1 rounded text-xs font-medium ${
            onTrack
              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
              : 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
          }`}>
            {onTrack ? 'On Track' : 'Behind Target'}
          </div>
        </div>

        {/* Progress Bars */}
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-600 dark:text-gray-300">Revenue Progress</span>
              <span className="font-medium">{formatPercent(revenuePercent)}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
              <div
                className="bg-green-600 h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${revenuePercent}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
              <span>{formatCurrency(currentRevenue)}</span>
              <span>{formatCurrency(monthlyGoal)}</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-600 dark:text-gray-300">Time Progress</span>
              <span className="font-medium">{formatPercent(timePercent)}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
              <div
                className="bg-blue-600 h-2.5 rounded-full"
                style={{ width: `${timePercent}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
              <span>Day {daysPassed}</span>
              <span>{daysInMonth} days</span>
            </div>
          </div>
        </div>

        {/* SVG Chart */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <svg width={chartWidth} height={chartHeight} className="overflow-visible">
            {/* Grid lines */}
            <defs>
              <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#e5e7eb" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width={chartWidth} height={chartHeight} fill="url(#grid)" />

            {/* Target line */}
            <path
              d={targetLine}
              stroke="#9ca3af"
              strokeWidth="2"
              strokeDasharray="5,5"
              fill="none"
            />

            {/* Actual progress line */}
            <path
              d={progressLine}
              stroke={onTrack ? "#10b981" : "#f59e0b"}
              strokeWidth="3"
              fill="none"
            />

            {/* Current position dot */}
            <circle
              cx={padding + (daysPassed / daysInMonth) * actualWidth}
              cy={chartHeight - padding - (revenuePercent / 100) * actualHeight}
              r="4"
              fill={onTrack ? "#10b981" : "#f59e0b"}
            />

            {/* Labels */}
            <text x={padding} y={chartHeight - 5} fontSize="10" fill="#6b7280">Start</text>
            <text x={chartWidth - padding - 20} y={chartHeight - 5} fontSize="10" fill="#6b7280">Month End</text>
            <text x={5} y={padding + 5} fontSize="10" fill="#6b7280">Goal</text>
          </svg>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="text-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
            <p className="text-gray-500 dark:text-gray-400">Expected</p>
            <p className="font-semibold">{formatCurrency(expectedRevenue)}</p>
          </div>
          <div className="text-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
            <p className="text-gray-500 dark:text-gray-400">Variance</p>
            <p className={`font-semibold ${currentRevenue >= expectedRevenue ? 'text-green-600' : 'text-orange-600'}`}>
              {currentRevenue >= expectedRevenue ? '+' : ''}{formatCurrency(currentRevenue - expectedRevenue)}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
'use client';

import { Card } from 'flowbite-react';
import { useSalesData } from '@/hooks/useSalesData';

export default function DailySalesOverview() {
  const { metrics, loading, error } = useSalesData();

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="mb-6">
        <div className="text-red-600 dark:text-red-400">
          Error loading sales data: {error}
        </div>
      </Card>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  // Calculate percentage to monthly goal (placeholder)
  const monthlyGoal = 2814460; // From the report
  const percentToGoal = (metrics.mtdRevenue / monthlyGoal) * 100;

  // Calculate days in month and progress
  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const daysPassed = today.getDate();
  const percentOfMonthPassed = (daysPassed / daysInMonth) * 100;

  return (
    <div className="space-y-6 mb-6">
      {/* Section Header */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">
          Real-time Sales Performance and Analytics
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Live data updated every 15 minutes
        </p>
      </div>

      {/* Main Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Today's Sales */}
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Today&apos;s Sales
              </p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {formatCurrency(metrics.todaySales)}
              </p>
            </div>
          </div>
        </Card>

        {/* WTD Revenue */}
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M8 7V3a4 4 0 118 0v4a1 1 0 102 0V3a6 6 0 10-12 0v4a4.978 4.978 0 00-1.636 1.669c-.203.32-.364.659-.464 1.021a1 1 0 00.007.506c.123.424.441.78.78.947.508.25 1.071.25 1.58 0 .339-.167.657-.523.78-.947a1 1 0 00.007-.506 4.978 4.978 0 00-.464-1.021A4.978 4.978 0 008 7z" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                WTD Revenue
              </p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {formatCurrency(metrics.wtdRevenue)}
              </p>
            </div>
          </div>
        </Card>

        {/* MTD Revenue */}
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                MTD Revenue
              </p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {formatCurrency(metrics.mtdRevenue)}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {formatPercent(percentToGoal)} to goal
              </p>
            </div>
          </div>
        </Card>

        {/* YTD Revenue */}
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-indigo-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                YTD Revenue (2025)
              </p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {formatCurrency(metrics.ytdRevenue)}
              </p>
              <p className="text-xs text-red-600 font-mono">
                DEBUG: {metrics.ytdRevenue} | Updated: {new Date(metrics.lastUpdated).toLocaleTimeString()}
              </p>
            </div>
          </div>
        </Card>

      </div>

      {/* Progress Summary Card */}
      <Card>
        <div className="space-y-6">
          {/* Monthly Progress Header */}
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Monthly Progress Summary
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Month Goal</p>
                  <p className="font-semibold">{formatCurrency(monthlyGoal)}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Left to Goal</p>
                  <p className="font-semibold text-orange-600">
                    {formatCurrency(monthlyGoal - metrics.mtdRevenue)}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Days Passed</p>
                  <p className="font-semibold">{daysPassed} of {daysInMonth}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">% of Month</p>
                  <p className="font-semibold">{formatPercent(percentOfMonthPassed)}</p>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500 dark:text-gray-400">Last updated</p>
              <p className="text-sm font-medium">
                {new Date(metrics.lastUpdated).toLocaleTimeString()}
              </p>
            </div>
          </div>

          {/* MTD Breakdowns */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-6 border-t border-gray-200 dark:border-gray-600">
            {/* MTD by Location */}
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-3">Month-to-Date by Location</h4>
              <div className="space-y-2">
                {Object.entries(metrics.mtdByLocation)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 5)
                  .map(([location, amount]) => (
                    <div key={location} className="flex justify-between items-center text-sm">
                      <span className="text-gray-600 dark:text-gray-300">{location}</span>
                      <span className="font-semibold">{formatCurrency(amount)}</span>
                    </div>
                  ))}
              </div>
            </div>

            {/* MTD by Category */}
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-3">Month-to-Date by Category</h4>
              <div className="space-y-2">
                {Object.entries(metrics.mtdByCategory)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 5)
                  .map(([category, amount]) => (
                    <div key={category} className="flex justify-between items-center text-sm">
                      <span className="text-gray-600 dark:text-gray-300">{category}</span>
                      <span className="font-semibold">{formatCurrency(amount)}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
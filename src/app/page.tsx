'use client';

import DailySalesOverview from '@/components/DailySalesOverview';
import StorePerformance from '@/components/StorePerformance';
import SalesTeamPerformance from '@/components/SalesTeamPerformance';
import MonthlyProgressChart from '@/components/MonthlyProgressChart';
import { useSalesData } from '@/hooks/useSalesData';

export default function Dashboard() {
  const { metrics } = useSalesData();
  const monthlyGoal = 2814460;
  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const daysPassed = today.getDate();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Modern Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center">
                  <svg className="h-5 w-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
                  </svg>
                </div>
                <h1 className="text-xl font-semibold text-gray-900 dark:text-white">SpaFlow</h1>
              </div>
              <div className="hidden md:flex">
                <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900 dark:text-green-200">
                  <span className="mr-1 h-1.5 w-1.5 rounded-full bg-green-400"></span>
                  Live Data
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <nav className="hidden md:flex space-x-1">
                <a
                  href="/transactions"
                  className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Transactions
                </a>
                <a
                  href="/inventory"
                  className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  Inventory
                </a>
              </nav>

              <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                <svg className="mr-1 h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Syncs every 15min
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-8">
          {/* Page Title */}
          <div>
            <h2 className="text-2xl font-bold leading-7 text-gray-900 dark:text-white sm:truncate sm:text-3xl sm:tracking-tight">
              Sales Dashboard
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Real-time sales performance and analytics
            </p>
          </div>

          {/* Daily Sales Overview */}
          <DailySalesOverview />

          {/* Performance Analytics Grid */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Main Performance Section */}
            <div className="lg:col-span-2 space-y-8">
              {/* Monthly Progress Chart */}
              <MonthlyProgressChart
                currentRevenue={metrics.mtdRevenue}
                monthlyGoal={monthlyGoal}
                daysInMonth={daysInMonth}
                daysPassed={daysPassed}
              />

              {/* Store Performance */}
              <StorePerformance />
            </div>

            {/* Sidebar Performance */}
            <div className="space-y-8">
              {/* Sales Team Performance */}
              <SalesTeamPerformance />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
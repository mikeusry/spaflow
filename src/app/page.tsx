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
  );
}
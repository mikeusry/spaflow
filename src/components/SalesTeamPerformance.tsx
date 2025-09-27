'use client';

import { Card, Table, TableBody, TableCell, TableHead, TableHeadCell, TableRow, Progress } from 'flowbite-react';
import { useSalesData } from '@/hooks/useSalesData';

export default function SalesTeamPerformance() {
  const { salesRepPerformance, loading, error } = useSalesData();

  if (loading) {
    return (
      <Card>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <div className="text-red-600 dark:text-red-400">
          Error loading sales team performance: {error}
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

  const getVarianceColor = (variance: number) => {
    if (variance >= 0) return 'text-green-600 dark:text-green-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getProgressColor = (percent: number) => {
    if (percent >= 100) return 'green';
    if (percent >= 75) return 'yellow';
    return 'red';
  };

  // Sales team data from the report for reference
  const salesTeamGoals = [
    { name: 'Cherry Durand', goal: 93460 },
    { name: 'Jodi Martin', goal: 170420 },
    { name: 'Brian Shedd', goal: 0 },
    { name: 'Ronnie Armento', goal: 143116 },
    { name: 'Tim Tillman', goal: 54608 },
    { name: 'Joe Brooks', goal: 225028 },
    { name: 'Donna Jensen', goal: 170420 },
    { name: 'Katie Cannington', goal: 134416 },
    { name: 'Larry Cheshier', goal: 115812 },
    { name: 'Glen Sanford', goal: 115812 },
    { name: 'David Wheaton', goal: 115812 },
    { name: 'Carter Hughes', goal: 156768 },
    { name: 'Mike Ruffolo', goal: 184072 },
    { name: 'Nicole Orozco', goal: 184072 },
    { name: 'Rich Feggeler', goal: 179120 },
    { name: 'Colleen Hall', goal: 148068 }
  ];

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
          Sales Team Performance
        </h3>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Goal vs Actual Revenue
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHead>
            <TableHeadCell>Sales Rep</TableHeadCell>
            <TableHeadCell>Goal Revenue</TableHeadCell>
            <TableHeadCell>Actual Revenue</TableHeadCell>
            <TableHeadCell>Variance</TableHeadCell>
            <TableHeadCell>% to Goal</TableHeadCell>
            <TableHeadCell>Progress</TableHeadCell>
          </TableHead>
          <TableBody className="divide-y">
            {salesRepPerformance.length > 0 ? (
              salesRepPerformance.slice(0, 10).map((rep, index) => (
                <TableRow key={index} className="bg-white dark:border-gray-700 dark:bg-gray-800">
                  <TableCell className="whitespace-nowrap font-medium text-gray-900 dark:text-white">
                    {rep.repName}
                  </TableCell>
                  <TableCell>
                    {formatCurrency(rep.goal)}
                  </TableCell>
                  <TableCell className="font-semibold">
                    {formatCurrency(rep.revenue)}
                  </TableCell>
                  <TableCell className={getVarianceColor(rep.variance)}>
                    {rep.variance >= 0 ? '+' : ''}{formatCurrency(rep.variance)}
                  </TableCell>
                  <TableCell className={getVarianceColor(rep.variance)}>
                    {formatPercent(rep.percentToGoal)}
                  </TableCell>
                  <TableCell>
                    <div className="w-24">
                      <Progress
                        progress={Math.min(rep.percentToGoal, 100)}
                        color={getProgressColor(rep.percentToGoal)}
                        size="sm"
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-gray-500 dark:text-gray-400">
                  Loading sales rep performance data...
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {salesRepPerformance.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-gray-500 dark:text-gray-400">Total Reps</p>
              <p className="font-semibold text-gray-900 dark:text-white">
                {salesRepPerformance.length}
              </p>
            </div>
            <div>
              <p className="text-gray-500 dark:text-gray-400">Team Revenue</p>
              <p className="font-semibold text-gray-900 dark:text-white">
                {formatCurrency(salesRepPerformance.reduce((sum, rep) => sum + rep.revenue, 0))}
              </p>
            </div>
            <div>
              <p className="text-gray-500 dark:text-gray-400">Team Goal</p>
              <p className="font-semibold text-gray-900 dark:text-white">
                {formatCurrency(salesRepPerformance.reduce((sum, rep) => sum + rep.goal, 0))}
              </p>
            </div>
            <div>
              <p className="text-gray-500 dark:text-gray-400">Reps On Target</p>
              <p className="font-semibold text-gray-900 dark:text-white">
                {salesRepPerformance.filter(rep => rep.percentToGoal >= 100).length}
              </p>
            </div>
          </div>
        </div>
      )}

    </Card>
  );
}
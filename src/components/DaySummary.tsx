import React from 'react';

interface DaySummaryProps {
  title: string;
  totalSales: number;
  totalQuotes: number;
  salesByLocation: Record<string, number>;
  salesByCategory: Record<string, number>;
  transactionCount: number;
  quoteCount: number;
  date: string;
}

export default function DaySummary({
  title,
  totalSales,
  totalQuotes,
  salesByLocation,
  salesByCategory,
  transactionCount,
  quoteCount,
  date
}: DaySummaryProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const locations = Object.entries(salesByLocation).sort((a, b) => b[1] - a[1]);
  const categories = Object.entries(salesByCategory).sort((a, b) => b[1] - a[1]);

  return (
    <div className="bg-white dark:bg-gray-800 shadow-sm ring-1 ring-gray-900/5 dark:ring-gray-700 sm:rounded-xl">
      <div className="px-4 py-6 sm:px-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold leading-6 text-gray-900 dark:text-white">
              {title}
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {formatDate(date)}
            </p>
          </div>
          <div className="flex space-x-8">
            {/* Completed Sales */}
            <div className="text-right">
              <div className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Completed Sales
              </div>
              <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                {formatCurrency(totalSales)}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {transactionCount} transaction{transactionCount !== 1 ? 's' : ''}
              </div>
            </div>

            {/* Quotes */}
            {quoteCount > 0 && (
              <div className="text-right">
                <div className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Quotes
                </div>
                <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
                  {formatCurrency(totalQuotes)}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  {quoteCount} quote{quoteCount !== 1 ? 's' : ''}
                </div>
              </div>
            )}
          </div>
        </div>

        {locations.length > 0 && (
          <div className="mt-6">
            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
              Sales by Location
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {locations.map(([location, amount]) => (
                <div
                  key={location}
                  className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {location}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {((amount / totalSales) * 100).toFixed(1)}% of total
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(amount)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {categories.length > 0 && (
          <div className="mt-6">
            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
              Sales by Category
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map(([category, amount]) => (
                <div
                  key={category}
                  className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4 border border-blue-200 dark:border-blue-700"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {category}
                      </p>
                      <p className="text-xs text-blue-600 dark:text-blue-400">
                        {((amount / Object.values(salesByCategory).reduce((sum, val) => sum + val, 0)) * 100).toFixed(1)}% of category sales
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(amount)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
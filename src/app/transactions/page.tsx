'use client';

import React, { useState } from 'react';
import { useGroupedTransactions } from '@/hooks/useGroupedTransactions';
import DaySummary from '@/components/DaySummary';
import DayTransactionList from '@/components/DayTransactionList';

export default function TransactionsPage() {
  const { today, yesterday, loading, error } = useGroupedTransactions();
  const [expandedDays, setExpandedDays] = useState<Set<string>>(new Set());

  const toggleDay = (day: string) => {
    const newExpanded = new Set(expandedDays);
    if (newExpanded.has(day)) {
      newExpanded.delete(day);
    } else {
      newExpanded.add(day);
    }
    setExpandedDays(newExpanded);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-600">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Recent Transactions
                </h1>
              </div>
              <div className="flex items-center space-x-4">
                <a
                  href="/"
                  className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                >
                  ← Back to Dashboard
                </a>
              </div>
            </div>
          </div>
        </nav>
        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="animate-pulse space-y-6">
              <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
              <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-600">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Recent Transactions
                </h1>
              </div>
              <div className="flex items-center space-x-4">
                <a
                  href="/"
                  className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                >
                  ← Back to Dashboard
                </a>
              </div>
            </div>
          </div>
        </nav>
        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="bg-red-50 dark:bg-red-900/50 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <div className="text-red-600 dark:text-red-400">
                Error loading transactions: {error}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navigation Header */}
      <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                Recent Transactions
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <a
                href="/"
                className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
              >
                ← Back to Dashboard
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0 space-y-6">
          {/* Today Section */}
          {today && (
            <div className="bg-white dark:bg-gray-800 shadow-sm ring-1 ring-gray-900/5 dark:ring-gray-700 sm:rounded-xl overflow-hidden">
              {/* Summary - Always visible */}
              <DaySummary
                title={today.displayDate}
                totalSales={today.totalSales}
                totalQuotes={today.totalQuotes}
                salesByLocation={today.salesByLocation}
                salesByCategory={today.salesByCategory}
                transactionCount={today.transactionCount}
                quoteCount={today.quoteCount}
                date={today.date}
              />

              {/* Accordion Toggle */}
              <div className="border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => toggleDay('today')}
                  className="w-full px-6 py-4 text-left hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:bg-gray-50 dark:focus:bg-gray-700 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      View Details ({today.transactionCount} transactions{today.quoteCount > 0 ? `, ${today.quoteCount} quotes` : ''})
                    </span>
                    <svg
                      className={`h-5 w-5 text-gray-400 transition-transform ${
                        expandedDays.has('today') ? 'rotate-180' : ''
                      }`}
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                    </svg>
                  </div>
                </button>

                {/* Transaction List - Collapsible */}
                {expandedDays.has('today') && (
                  <div className="border-t border-gray-200 dark:border-gray-700">
                    <DayTransactionList
                      transactions={[...today.transactions, ...today.quotes]}
                      title={today.displayDate}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Yesterday Section */}
          {yesterday && (
            <div className="bg-white dark:bg-gray-800 shadow-sm ring-1 ring-gray-900/5 dark:ring-gray-700 sm:rounded-xl overflow-hidden">
              {/* Summary - Always visible */}
              <DaySummary
                title={yesterday.displayDate}
                totalSales={yesterday.totalSales}
                totalQuotes={yesterday.totalQuotes}
                salesByLocation={yesterday.salesByLocation}
                salesByCategory={yesterday.salesByCategory}
                transactionCount={yesterday.transactionCount}
                quoteCount={yesterday.quoteCount}
                date={yesterday.date}
              />

              {/* Accordion Toggle */}
              <div className="border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => toggleDay('yesterday')}
                  className="w-full px-6 py-4 text-left hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:bg-gray-50 dark:focus:bg-gray-700 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      View Details ({yesterday.transactionCount} transactions{yesterday.quoteCount > 0 ? `, ${yesterday.quoteCount} quotes` : ''})
                    </span>
                    <svg
                      className={`h-5 w-5 text-gray-400 transition-transform ${
                        expandedDays.has('yesterday') ? 'rotate-180' : ''
                      }`}
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                    </svg>
                  </div>
                </button>

                {/* Transaction List - Collapsible */}
                {expandedDays.has('yesterday') && (
                  <div className="border-t border-gray-200 dark:border-gray-700">
                    <DayTransactionList
                      transactions={[...yesterday.transactions, ...yesterday.quotes]}
                      title={yesterday.displayDate}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* No Data State */}
          {!today && !yesterday && (
            <div className="text-center py-12">
              <div className="text-gray-500 dark:text-gray-400">
                <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="text-lg font-medium mb-2">No Transactions Found</h3>
                <p className="text-sm">No transactions found for today or yesterday.</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
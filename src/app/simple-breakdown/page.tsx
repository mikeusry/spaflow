'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface TransactionTypeBreakdown {
  transaction_type: string;
  type_name: string;
  count: number;
  total_amount: number;
}

interface DayBreakdown {
  date: string;
  total_amount: number;
  transaction_count: number;
  types: TransactionTypeBreakdown[];
}

export default function SimpleBreakdownPage() {
  const [data, setData] = useState<DayBreakdown[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Get last 7 days
      const dates: string[] = [];
      const today = new Date();
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        dates.push(date.toISOString().split('T')[0]);
      }

      console.log('Fetching data for dates:', dates);

      // Get all transactions for last 7 days
      const { data: transactions, error: transError } = await supabase
        .from('rb_transactions')
        .select('transaction_close_date, transaction_total, transaction_type')
        .gte('transaction_close_date', `${dates[0]}T00:00:00`)
        .lt('transaction_close_date', `${dates[dates.length - 1]}T23:59:59`);

      if (transError) throw transError;

      // Get transaction types for lookup
      const { data: transactionTypes, error: typesError } = await supabase
        .from('rb_transaction_types')
        .select('*');

      if (typesError) throw typesError;

      console.log('Transaction types:', transactionTypes);
      console.log('Sample transactions:', transactions?.slice(0, 3));

      // Create lookup map for transaction types
      const typeMap = new Map();
      transactionTypes?.forEach(type => {
        // Use the actual field names from your database
        const key = type.transaction_type; // This should be the field that matches rb_transactions.transaction_type
        const name = type.type_name; // This should be the descriptive name
        typeMap.set(key, name);
      });

      console.log('Type mapping:', Object.fromEntries(typeMap));

      // Process data by day
      const results: DayBreakdown[] = dates.map(date => {
        // Filter transactions for this day
        const dayTransactions = transactions?.filter(t =>
          t.transaction_close_date?.startsWith(date)
        ) || [];

        // Group by transaction type
        const typeGroups = new Map<string, TransactionTypeBreakdown>();

        dayTransactions.forEach(transaction => {
          const type = transaction.transaction_type || 'NULL';
          const amount = transaction.transaction_total || 0;
          const typeName = typeMap.get(type) || type;

          if (!typeGroups.has(type)) {
            typeGroups.set(type, {
              transaction_type: type,
              type_name: typeName,
              count: 0,
              total_amount: 0
            });
          }

          const group = typeGroups.get(type)!;
          group.count++;
          group.total_amount += amount;
        });

        const totalAmount = dayTransactions.reduce((sum, t) => sum + (t.transaction_total || 0), 0);

        return {
          date,
          total_amount: totalAmount,
          transaction_count: dayTransactions.length,
          types: Array.from(typeGroups.values()).sort((a, b) => b.total_amount - a.total_amount)
        };
      });

      setData(results);

    } catch (err) {
      console.error('Error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold mb-8">Simple Transaction Breakdown</h1>
          <div className="animate-pulse space-y-4">
            {[...Array(7)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold mb-8">Simple Transaction Breakdown</h1>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="text-red-600">Error: {error}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold">Last 7 Days - Transaction Breakdown</h1>
          <a href="/" className="text-blue-600 hover:text-blue-800">← Back to Dashboard</a>
        </div>

        <div className="space-y-6">
          {data.map((day) => (
            <div key={day.date} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-semibold">{formatDate(day.date)}</h3>
                    <p className="text-sm text-gray-600">{day.transaction_count} transactions</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">{formatCurrency(day.total_amount)}</div>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <h4 className="text-md font-medium mb-4">By Transaction Type</h4>
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-2 px-4 font-medium text-gray-700">Type Code</th>
                        <th className="text-left py-2 px-4 font-medium text-gray-700">Type Name</th>
                        <th className="text-left py-2 px-4 font-medium text-gray-700">Count</th>
                        <th className="text-left py-2 px-4 font-medium text-gray-700">Total Amount</th>
                        <th className="text-left py-2 px-4 font-medium text-gray-700">Average</th>
                      </tr>
                    </thead>
                    <tbody>
                      {day.types.map((type, index) => (
                        <tr key={index} className="border-b border-gray-100">
                          <td className="py-2 px-4 font-mono text-sm">{type.transaction_type}</td>
                          <td className="py-2 px-4">{type.type_name}</td>
                          <td className="py-2 px-4">{type.count}</td>
                          <td className="py-2 px-4 font-semibold">{formatCurrency(type.total_amount)}</td>
                          <td className="py-2 px-4">{formatCurrency(type.total_amount / type.count)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-2">7-Day Summary</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-2xl font-bold text-blue-900">
                {formatCurrency(data.reduce((sum, day) => sum + day.total_amount, 0))}
              </div>
              <div className="text-sm text-blue-600">Total Revenue</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-900">
                {data.reduce((sum, day) => sum + day.transaction_count, 0)}
              </div>
              <div className="text-sm text-blue-600">Total Transactions</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
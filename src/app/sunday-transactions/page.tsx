'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface Transaction {
  rb_transaction_id: number;
  transaction_close_date: string;
  transaction_total: number;
  transaction_type: string | null;
  sales_rep_name?: string;
  store_location_name?: string;
  rb_cust_id?: number;
  rb_transaction_types?: {
    type_name: string;
    code: string;
  };
}

export default function SundayTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSundayTransactions = async () => {
    try {
      setLoading(true);

      // Get transactions first
      const { data: rawTransactions, error: transError } = await supabase
        .from('rb_transactions')
        .select('*')
        .gte('transaction_close_date', '2025-09-21T00:00:00')
        .lt('transaction_close_date', '2025-09-22T00:00:00')
        .order('transaction_close_date', { ascending: true });

      if (transError) throw transError;

      // Get all transaction types
      const { data: allTypes, error: typesError } = await supabase
        .from('rb_transaction_types')
        .select('*');

      if (typesError) throw typesError;

      console.log('Raw transactions:', rawTransactions?.length);
      console.log('All transaction types:', allTypes);

      // Create lookup map
      const typeMap = new Map();
      allTypes?.forEach(type => {
        // Try different field combinations
        const key = type.code || type.type_code || type.id;
        const name = type.type_name || type.name || type.description;
        if (key) {
          typeMap.set(key, name);
        }
      });

      console.log('Type map:', Object.fromEntries(typeMap));

      // Combine the data
      const sundayTransactions = rawTransactions?.map(transaction => ({
        ...transaction,
        rb_transaction_types: transaction.transaction_type ? {
          type_name: typeMap.get(transaction.transaction_type) || 'Unknown',
          code: transaction.transaction_type
        } : null
      }));

      // Check transaction_type values
      const typeValues = sundayTransactions?.map(t => t.transaction_type) || [];
      const uniqueTypes = [...new Set(typeValues)];
      console.log('Unique transaction_type values:', uniqueTypes);
      console.log('Type counts:', uniqueTypes.map(type => ({
        type,
        count: typeValues.filter(t => t === type).length
      })));

      setTransactions(sundayTransactions || []);

    } catch (err) {
      console.error('Error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSundayTransactions();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold mb-8">Sunday Transactions</h1>
          <div className="animate-pulse">
            <div className="h-32 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold mb-8">Sunday Transactions</h1>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="text-red-600">Error: {error}</div>
          </div>
        </div>
      </div>
    );
  }

  const totalAmount = transactions.reduce((sum, t) => sum + (t.transaction_total || 0), 0);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold">Sunday, September 21 - All Transactions</h1>
          <a href="/" className="text-blue-600 hover:text-blue-800">← Back to Dashboard</a>
        </div>

        {/* Summary */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-3xl font-bold text-gray-900">{transactions.length}</div>
              <div className="text-sm text-gray-600">Total Transactions</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-gray-900">{formatCurrency(totalAmount)}</div>
              <div className="text-sm text-gray-600">Total Amount</div>
            </div>
          </div>
        </div>

        {/* All Transactions Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h3 className="text-lg font-semibold">All Transactions</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Transaction ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date/Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Transaction Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sales Rep
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Store
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer ID
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {transactions.map((transaction) => (
                  <tr key={transaction.rb_transaction_id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {transaction.rb_transaction_id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDateTime(transaction.transaction_close_date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      {formatCurrency(transaction.transaction_total)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {transaction.rb_transaction_types?.type_name || 'Unknown Type'}
                        </span>
                        <span className="text-xs text-gray-400 font-mono">
                          ({transaction.transaction_type === null ? 'NULL' : transaction.transaction_type || 'EMPTY'})
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {transaction.sales_rep_name || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {transaction.store_location_name || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {transaction.rb_cust_id || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
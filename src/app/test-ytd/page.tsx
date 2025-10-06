'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function TestYTDPage() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const runTest = async () => {
      console.log('🧪 Running YTD Test Query...');

      const { data, error } = await supabase
        .from('rb_transactions')
        .select('transaction_total, transaction_close_date, rb_transaction_id, transaction_type')
        .gte('transaction_close_date', '2025-01-01T00:00:00')
        .lt('transaction_close_date', '2026-01-01T00:00:00')
        .gt('transaction_total', 0);

      if (error) {
        console.error('❌ Query Error:', error);
        setResult({ error: error.message });
        setLoading(false);
        return;
      }

      console.log('📊 Raw Results:', {
        totalRecords: data?.length || 0,
        firstFew: data?.slice(0, 5)
      });

      // Calculate the sum
      const totalSum = data?.reduce((sum, t) => sum + (t.transaction_total || 0), 0) || 0;
      const transactionCount = data?.length || 0;

      // Deduplicate by rb_transaction_id
      const uniqueTransactions = new Map();
      data?.forEach(t => {
        if (!uniqueTransactions.has(t.rb_transaction_id)) {
          uniqueTransactions.set(t.rb_transaction_id, t);
        }
      });
      const dedupedSum = Array.from(uniqueTransactions.values())
        .reduce((sum, t) => sum + (t.transaction_total || 0), 0);

      // Filter out quotes
      const nonQuotes = Array.from(uniqueTransactions.values())
        .filter(t => t.transaction_type !== 'Q');
      const nonQuoteSum = nonQuotes.reduce((sum, t) => sum + (t.transaction_total || 0), 0);

      const result = {
        rawSum: totalSum,
        rawCount: transactionCount,
        uniqueCount: uniqueTransactions.size,
        dedupedSum: dedupedSum,
        nonQuoteCount: nonQuotes.length,
        nonQuoteSum: nonQuoteSum,
        sampleTransactions: data?.slice(0, 10).map(t => ({
          id: t.rb_transaction_id,
          date: t.transaction_close_date,
          total: t.transaction_total,
          type: t.transaction_type
        }))
      };

      console.log('💰 Test Results:', result);
      setResult(result);
      setLoading(false);
    };

    runTest();
  }, []);

  if (loading) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-4">Testing YTD Query...</h1>
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-bold">YTD 2025 Test Results</h1>

      {result.error ? (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <strong>Error:</strong> {result.error}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold mb-4">Query Results</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Raw Records (with duplicates)</p>
                <p className="text-xl font-bold">{result.rawCount?.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-gray-500">Raw Sum (with duplicates)</p>
                <p className="text-xl font-bold">${result.rawSum?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              </div>
              <div>
                <p className="text-gray-500">Unique Transactions</p>
                <p className="text-xl font-bold">{result.uniqueCount?.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-gray-500">Deduped Sum</p>
                <p className="text-xl font-bold">${result.dedupedSum?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              </div>
              <div>
                <p className="text-gray-500">Non-Quote Transactions</p>
                <p className="text-xl font-bold">{result.nonQuoteCount?.toLocaleString()}</p>
              </div>
              <div className="col-span-2">
                <p className="text-gray-500">Final YTD (Deduped + No Quotes)</p>
                <p className="text-3xl font-bold text-green-600">${result.nonQuoteSum?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold mb-4">Sample Transactions (First 10)</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-4 py-2 text-left">Transaction ID</th>
                    <th className="px-4 py-2 text-left">Date</th>
                    <th className="px-4 py-2 text-right">Total</th>
                    <th className="px-4 py-2 text-left">Type</th>
                  </tr>
                </thead>
                <tbody>
                  {result.sampleTransactions?.map((t: any) => (
                    <tr key={t.id} className="border-t border-gray-200 dark:border-gray-700">
                      <td className="px-4 py-2">{t.id}</td>
                      <td className="px-4 py-2">{t.date}</td>
                      <td className="px-4 py-2 text-right">${t.total?.toLocaleString()}</td>
                      <td className="px-4 py-2">{t.type || 'NULL'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function CheckColumnsPage() {
  const [transactionTypesData, setTransactionTypesData] = useState<any>(null);
  const [transactionsData, setTransactionsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get rb_transaction_types structure and data
        const { data: types, error: typesError } = await supabase
          .from('rb_transaction_types')
          .select('*')
          .limit(5);

        console.log('rb_transaction_types data:', types);
        console.log('rb_transaction_types error:', typesError);

        // Get rb_transactions transaction_type samples
        const { data: transactions, error: transError } = await supabase
          .from('rb_transactions')
          .select('transaction_type')
          .not('transaction_type', 'is', null)
          .limit(10);

        console.log('rb_transactions transaction_type samples:', transactions);

        setTransactionTypesData({ data: types, error: typesError });
        setTransactionsData({ data: transactions, error: transError });

      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold mb-8">Checking Column Names</h1>
          <div className="animate-pulse">
            <div className="h-32 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold">Check Column Names for Foreign Key</h1>
          <a href="/" className="text-blue-600 hover:text-blue-800">← Back to Dashboard</a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* rb_transaction_types */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold mb-4">rb_transaction_types</h2>

            {transactionTypesData?.data && transactionTypesData.data.length > 0 && (
              <>
                <div className="mb-4">
                  <h3 className="font-medium text-green-600">Column Names:</h3>
                  <div className="bg-green-50 p-3 rounded mt-2">
                    <code className="text-sm">
                      {Object.keys(transactionTypesData.data[0]).join(', ')}
                    </code>
                  </div>
                </div>

                <div>
                  <h3 className="font-medium mb-2">Sample Data:</h3>
                  <div className="bg-gray-50 p-3 rounded overflow-auto">
                    <pre className="text-xs">
                      {JSON.stringify(transactionTypesData.data, null, 2)}
                    </pre>
                  </div>
                </div>
              </>
            )}

            {transactionTypesData?.error && (
              <div className="bg-red-50 p-3 rounded">
                <div className="text-red-600 text-sm">
                  Error: {JSON.stringify(transactionTypesData.error)}
                </div>
              </div>
            )}
          </div>

          {/* rb_transactions */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold mb-4">rb_transactions.transaction_type</h2>

            {transactionsData?.data && (
              <>
                <div className="mb-4">
                  <h3 className="font-medium text-blue-600">Sample transaction_type values:</h3>
                  <div className="bg-blue-50 p-3 rounded mt-2">
                    {transactionsData.data.map((t: any, i: number) => (
                      <div key={i} className="text-sm font-mono">
                        {JSON.stringify(t.transaction_type)}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <h3 className="font-medium text-blue-600">Unique values:</h3>
                  <div className="bg-blue-50 p-3 rounded mt-2">
                    <code className="text-sm">
                      {[...new Set(transactionsData.data.map((t: any) => t.transaction_type))].join(', ')}
                    </code>
                  </div>
                </div>
              </>
            )}

            {transactionsData?.error && (
              <div className="bg-red-50 p-3 rounded">
                <div className="text-red-600 text-sm">
                  Error: {JSON.stringify(transactionsData.error)}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* SQL Command */}
        {transactionTypesData?.data && transactionTypesData.data.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-8">
            <h2 className="text-xl font-semibold mb-4">Correct SQL Command</h2>
            <p className="text-gray-600 mb-4">
              Based on the column names found, here's the correct foreign key creation command:
            </p>

            <div className="bg-gray-100 p-4 rounded">
              <pre className="text-sm">
{`-- Check what the primary key column is in rb_transaction_types
-- It's likely one of: ${Object.keys(transactionTypesData.data[0]).join(', ')}

-- Then create the foreign key like this:
ALTER TABLE rb_transactions
ADD CONSTRAINT fk_rb_transaction_type
FOREIGN KEY (transaction_type)
REFERENCES rb_transaction_types([PRIMARY_KEY_COLUMN]);

-- Replace [PRIMARY_KEY_COLUMN] with the actual primary key field name`}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
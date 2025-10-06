'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface TableInfo {
  tableName: string;
  columns: any[];
  sampleData: any[];
  relationships: any[];
}

export default function DatabaseExplorer() {
  const [tables, setTables] = useState<TableInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const exploreTables = async () => {
    try {
      setLoading(true);

      // Get all tables that start with 'rb_'
      const tableNames = [
        'rb_transactions',
        'rb_transaction_types',
        'rb_transaction_items',
        'rb_customers'
      ];

      const tableInfos: TableInfo[] = [];

      for (const tableName of tableNames) {
        console.log(`🔍 Exploring table: ${tableName}`);

        // Get sample data to understand structure
        const { data: sampleData, error: dataError } = await supabase
          .from(tableName)
          .select('*')
          .limit(3);

        if (dataError) {
          console.error(`Error fetching ${tableName}:`, dataError);
          continue;
        }

        // Get column information
        const columns = sampleData && sampleData.length > 0
          ? Object.keys(sampleData[0]).map(key => ({
              name: key,
              type: typeof sampleData[0][key],
              sample: sampleData[0][key]
            }))
          : [];

        tableInfos.push({
          tableName,
          columns,
          sampleData: sampleData || [],
          relationships: [] // We'll add this later
        });

        console.log(`✅ ${tableName}:`, { columns: columns.length, rows: sampleData?.length });
      }

      setTables(tableInfos);
      console.log('🎯 Database exploration complete:', tableInfos);

    } catch (err) {
      console.error('❌ Database exploration failed:', err);
      setError(err instanceof Error ? err.message : 'Failed to explore database');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    exploreTables();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold mb-8">Database Explorer</h1>
          <div className="animate-pulse space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold mb-8">Database Explorer</h1>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="text-red-600">Error: {error}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Database Explorer</h1>
          <a href="/" className="text-blue-600 hover:text-blue-800">← Back to Dashboard</a>
        </div>

        <div className="space-y-8">
          {tables.map((table) => (
            <div key={table.tableName} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {table.tableName}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {table.columns.length} columns • {table.sampleData.length} sample rows
                </p>
              </div>

              <div className="p-6">
                <h3 className="text-lg font-medium mb-4 text-gray-900 dark:text-white">Columns</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-600">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                          Column Name
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                          Type
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                          Sample Value
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
                      {table.columns.map((column) => (
                        <tr key={column.name}>
                          <td className="px-4 py-2 text-sm font-medium text-gray-900 dark:text-white">
                            {column.name}
                          </td>
                          <td className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">
                            {column.type}
                          </td>
                          <td className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400 font-mono">
                            {JSON.stringify(column.sample)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {table.sampleData.length > 0 && (
                  <>
                    <h3 className="text-lg font-medium mt-8 mb-4 text-gray-900 dark:text-white">Sample Data</h3>
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 overflow-x-auto">
                      <pre className="text-xs text-gray-700 dark:text-gray-300">
                        {JSON.stringify(table.sampleData[0], null, 2)}
                      </pre>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
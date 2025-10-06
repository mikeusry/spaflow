'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface TableRelationship {
  tableName: string;
  foreignKeys: any[];
  referencedBy: any[];
  sampleData: any[];
}

export default function SchemaMapperPage() {
  const [relationships, setRelationships] = useState<TableRelationship[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const mapSchema = async () => {
    try {
      setLoading(true);

      const tables = ['rb_transactions', 'rb_transaction_types', 'rb_transaction_items', 'rb_customers'];
      const relationshipData: TableRelationship[] = [];

      for (const tableName of tables) {
        console.log(`🔍 Mapping ${tableName}...`);

        // Get sample data
        const { data: sampleData, error: dataError } = await supabase
          .from(tableName)
          .select('*')
          .limit(3);

        if (dataError) {
          console.error(`Error fetching ${tableName}:`, dataError);
          continue;
        }

        // Test relationships - try to JOIN with other tables
        let foreignKeys: any[] = [];
        let referencedBy: any[] = [];

        // Test if this table has foreign keys
        if (tableName === 'rb_transactions') {
          // Test JOIN with transaction_types
          try {
            const { data: typeTest, error: typeError } = await supabase
              .from('rb_transactions')
              .select(`
                rb_transaction_id,
                transaction_type,
                rb_transaction_types (*)
              `)
              .not('transaction_type', 'is', null)
              .limit(1);

            if (!typeError && typeTest && typeTest.length > 0 && typeTest[0].rb_transaction_types) {
              foreignKeys.push({
                column: 'transaction_type',
                referencesTable: 'rb_transaction_types',
                referencesColumn: 'detected via JOIN',
                sample: typeTest[0]
              });
            }
          } catch (e) {
            console.log('No relationship with rb_transaction_types');
          }

          // Test JOIN with customers
          try {
            const { data: custTest, error: custError } = await supabase
              .from('rb_transactions')
              .select(`
                rb_transaction_id,
                rb_cust_id,
                rb_customers (*)
              `)
              .not('rb_cust_id', 'is', null)
              .limit(1);

            if (!custError && custTest && custTest.length > 0 && custTest[0].rb_customers) {
              foreignKeys.push({
                column: 'rb_cust_id',
                referencesTable: 'rb_customers',
                referencesColumn: 'detected via JOIN',
                sample: custTest[0]
              });
            }
          } catch (e) {
            console.log('No relationship with rb_customers');
          }
        }

        // Test if rb_transaction_items references this table
        if (tableName === 'rb_transactions') {
          try {
            const { data: itemTest, error: itemError } = await supabase
              .from('rb_transaction_items')
              .select(`
                rb_transaction_id,
                rb_transactions (*)
              `)
              .limit(1);

            if (!itemError && itemTest && itemTest.length > 0 && itemTest[0].rb_transactions) {
              referencedBy.push({
                table: 'rb_transaction_items',
                column: 'rb_transaction_id',
                sample: itemTest[0]
              });
            }
          } catch (e) {
            console.log('No reference from rb_transaction_items');
          }
        }

        relationshipData.push({
          tableName,
          foreignKeys,
          referencedBy,
          sampleData: sampleData || []
        });
      }

      setRelationships(relationshipData);
      console.log('🎯 Schema mapping complete:', relationshipData);

    } catch (err) {
      console.error('❌ Schema mapping failed:', err);
      setError(err instanceof Error ? err.message : 'Failed to map schema');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    mapSchema();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold mb-8">Schema & Relationships Mapper</h1>
          <div className="animate-pulse space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold mb-8">Schema & Relationships Mapper</h1>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="text-red-600">Error: {error}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold">Database Schema & Relationships</h1>
          <a href="/" className="text-blue-600 hover:text-blue-800">← Back to Dashboard</a>
        </div>

        <div className="space-y-8">
          {relationships.map((table) => (
            <div key={table.tableName} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                <h2 className="text-xl font-semibold text-gray-900">{table.tableName}</h2>
                <p className="text-sm text-gray-600">
                  {table.sampleData.length > 0 && `${Object.keys(table.sampleData[0]).length} columns`}
                  {table.foreignKeys.length > 0 && ` • ${table.foreignKeys.length} foreign keys`}
                  {table.referencedBy.length > 0 && ` • Referenced by ${table.referencedBy.length} tables`}
                </p>
              </div>

              <div className="p-6 space-y-6">
                {/* Foreign Keys */}
                {table.foreignKeys.length > 0 && (
                  <div>
                    <h3 className="text-lg font-medium mb-3 text-green-600">✅ Foreign Keys (Working Relationships)</h3>
                    <div className="space-y-3">
                      {table.foreignKeys.map((fk, index) => (
                        <div key={index} className="bg-green-50 border border-green-200 rounded-lg p-4">
                          <div className="font-medium text-green-800">
                            {table.tableName}.{fk.column} → {fk.referencesTable}
                          </div>
                          <div className="text-sm text-green-600 mt-1">
                            References: {fk.referencesColumn}
                          </div>
                          {fk.sample && (
                            <details className="mt-2">
                              <summary className="text-sm text-green-600 cursor-pointer">View sample JOIN result</summary>
                              <pre className="text-xs bg-white p-2 rounded mt-1 overflow-auto">
                                {JSON.stringify(fk.sample, null, 2)}
                              </pre>
                            </details>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Referenced By */}
                {table.referencedBy.length > 0 && (
                  <div>
                    <h3 className="text-lg font-medium mb-3 text-blue-600">🔗 Referenced By</h3>
                    <div className="space-y-3">
                      {table.referencedBy.map((ref, index) => (
                        <div key={index} className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                          <div className="font-medium text-blue-800">
                            {ref.table}.{ref.column} → {table.tableName}
                          </div>
                          {ref.sample && (
                            <details className="mt-2">
                              <summary className="text-sm text-blue-600 cursor-pointer">View sample JOIN result</summary>
                              <pre className="text-xs bg-white p-2 rounded mt-1 overflow-auto">
                                {JSON.stringify(ref.sample, null, 2)}
                              </pre>
                            </details>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sample Data */}
                {table.sampleData.length > 0 && (
                  <div>
                    <h3 className="text-lg font-medium mb-3 text-gray-600">📋 Sample Data</h3>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Object.keys(table.sampleData[0]).map((column) => (
                          <div key={column} className="bg-white p-3 rounded border">
                            <div className="font-medium text-sm text-gray-700">{column}</div>
                            <div className="text-xs text-gray-500 font-mono mt-1">
                              {JSON.stringify(table.sampleData[0][column])}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* No Relationships */}
                {table.foreignKeys.length === 0 && table.referencedBy.length === 0 && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="text-yellow-800">⚠️ No relationships detected for this table</div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Relationship Summary</h3>
          <div className="space-y-2">
            {relationships.map((table) => (
              <div key={table.tableName} className="text-sm">
                <span className="font-medium">{table.tableName}:</span>{' '}
                {table.foreignKeys.length} outgoing, {table.referencedBy.length} incoming relationships
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
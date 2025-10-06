'use client';

import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function CreateRelationshipPage() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const analyzeRelationship = async () => {
    try {
      setLoading(true);
      setError(null);

      const newResults: any[] = [];

      // First, check both tables to understand the structure
      newResults.push({ step: '1. Checking rb_transaction_types table structure' });

      const { data: transactionTypes, error: typesError } = await supabase
        .from('rb_transaction_types')
        .select('*')
        .limit(5);

      if (typesError) {
        newResults.push({ error: 'Error fetching transaction types', details: typesError });
      } else {
        newResults.push({
          success: 'rb_transaction_types structure',
          data: transactionTypes,
          fields: transactionTypes && transactionTypes.length > 0 ? Object.keys(transactionTypes[0]) : []
        });
      }

      // Check rb_transactions table for transaction_type values
      newResults.push({ step: '2. Checking rb_transactions transaction_type values' });

      const { data: transactions, error: transError } = await supabase
        .from('rb_transactions')
        .select('transaction_type')
        .not('transaction_type', 'is', null)
        .limit(20);

      if (transError) {
        newResults.push({ error: 'Error fetching transactions', details: transError });
      } else {
        const uniqueTypes = [...new Set(transactions?.map(t => t.transaction_type) || [])];
        newResults.push({
          success: 'Unique transaction_type values in rb_transactions',
          data: uniqueTypes
        });
      }

      // Now try to create the relationship using SQL
      newResults.push({ step: '3. Creating foreign key relationship' });

      // First, let's see what constraint might exist
      const { data: constraintCheck, error: constraintError } = await supabase
        .rpc('get_table_constraints', { table_name: 'rb_transactions' });

      if (!constraintError && constraintCheck) {
        newResults.push({ info: 'Existing constraints', data: constraintCheck });
      }

      // Attempt to create the foreign key relationship
      // This assumes the primary key in rb_transaction_types matches transaction_type values
      const relationshipSQL = `
        ALTER TABLE rb_transactions
        ADD CONSTRAINT fk_transaction_type
        FOREIGN KEY (transaction_type)
        REFERENCES rb_transaction_types(transaction_type);
      `;

      newResults.push({ step: '4. Executing relationship creation SQL', sql: relationshipSQL });

      const { data: relationshipResult, error: relationshipError } = await supabase
        .rpc('execute_sql', { sql_query: relationshipSQL });

      if (relationshipError) {
        newResults.push({ error: 'Failed to create relationship', details: relationshipError });

        // Try alternative approach - maybe the key field has a different name
        const alternativeSQL = `
          SELECT column_name, data_type
          FROM information_schema.columns
          WHERE table_name = 'rb_transaction_types'
          AND table_schema = 'public';
        `;

        const { data: columnInfo, error: columnError } = await supabase
          .rpc('execute_sql', { sql_query: alternativeSQL });

        if (!columnError) {
          newResults.push({ info: 'rb_transaction_types columns', data: columnInfo });
        }
      } else {
        newResults.push({ success: 'Foreign key relationship created!', data: relationshipResult });
      }

      setResults(newResults);

    } catch (err) {
      console.error('Error:', err);
      setError(err instanceof Error ? err.message : 'Failed to analyze relationship');
    } finally {
      setLoading(false);
    }
  };

  const testRelationship = async () => {
    try {
      setLoading(true);

      // Test the relationship with a JOIN query
      const { data: joinTest, error: joinError } = await supabase
        .from('rb_transactions')
        .select(`
          rb_transaction_id,
          transaction_type,
          transaction_total,
          rb_transaction_types (
            transaction_type,
            type_name
          )
        `)
        .not('transaction_type', 'is', null)
        .limit(5);

      if (joinError) {
        setResults(prev => [...prev, { error: 'JOIN test failed', details: joinError }]);
      } else {
        setResults(prev => [...prev, { success: 'JOIN test successful!', data: joinTest }]);
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Test failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold">Create Transaction Type Relationship</h1>
          <a href="/" className="text-blue-600 hover:text-blue-800">← Back to Dashboard</a>
        </div>

        <div className="space-y-4 mb-8">
          <button
            onClick={analyzeRelationship}
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Analyzing...' : 'Analyze & Create Relationship'}
          </button>

          <button
            onClick={testRelationship}
            disabled={loading}
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 ml-4"
          >
            Test Relationship
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="text-red-600">{error}</div>
          </div>
        )}

        <div className="space-y-4">
          {results.map((result, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              {result.step && (
                <h3 className="text-lg font-semibold mb-2 text-blue-600">{result.step}</h3>
              )}

              {result.success && (
                <div className="text-green-600 font-medium mb-2">{result.success}</div>
              )}

              {result.error && (
                <div className="text-red-600 font-medium mb-2">{result.error}</div>
              )}

              {result.info && (
                <div className="text-gray-600 font-medium mb-2">{result.info}</div>
              )}

              {result.sql && (
                <div className="bg-gray-100 rounded p-3 mb-2">
                  <pre className="text-sm">{result.sql}</pre>
                </div>
              )}

              {result.data && (
                <div className="bg-gray-50 rounded p-3">
                  <pre className="text-xs overflow-auto">
                    {JSON.stringify(result.data, null, 2)}
                  </pre>
                </div>
              )}

              {result.fields && (
                <div className="mt-2">
                  <div className="text-sm font-medium">Available fields:</div>
                  <div className="text-sm text-gray-600">{result.fields.join(', ')}</div>
                </div>
              )}

              {result.details && (
                <div className="bg-red-50 rounded p-3 mt-2">
                  <pre className="text-xs text-red-600">
                    {JSON.stringify(result.details, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import type { Transaction, TransactionItem, Customer, TransactionType, TransactionWithDetails } from '@/types/transaction';

export function useTransactions(days: number = 7) {
  const [transactions, setTransactions] = useState<TransactionWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = async () => {
    try {
      setLoading(true);

      // Calculate date range - expand to 30 days to find transactions with items
      const daysAgo = new Date();
      daysAgo.setDate(daysAgo.getDate() - Math.max(days, 30));

      // Fetch transactions from the specified period (exclude $0 transactions)
      const { data: transactionData, error: transactionError } = await supabase
        .from('rb_transactions')
        .select('*')
        .gte('transaction_date', daysAgo.toISOString())
        .gt('transaction_total', 0)
        .order('transaction_date', { ascending: false })
        .limit(100);

      if (transactionError) throw transactionError;

      if (transactionData && transactionData.length > 0) {
        // Get unique customer IDs and transaction types
        const customerIds = [...new Set(transactionData.map(t => t.rb_cust_id).filter(Boolean))];
        const transactionIds = transactionData.map(t => t.rb_transaction_id);

        // Fetch customers
        const { data: customers } = await supabase
          .from('rb_customers')
          .select('*')
          .in('cust_id', customerIds);

        // Fetch transaction items
        const { data: items } = await supabase
          .from('rb_transaction_items')
          .select('*')
          .in('rb_transaction_id', transactionIds);

        // Fetch transaction types
        const { data: types } = await supabase
          .from('rb_transaction_types')
          .select('*');

        // Create lookup maps
        const customerMap = new Map(customers?.map(c => [c.cust_id, c]) || []);
        const typeMap = new Map(types?.map(t => [t.type_code, t]) || []);

        // Group items by transaction
        const itemsMap = new Map<number, TransactionItem[]>();
        items?.forEach(item => {
          if (!itemsMap.has(item.rb_transaction_id)) {
            itemsMap.set(item.rb_transaction_id, []);
          }
          itemsMap.get(item.rb_transaction_id)!.push(item);
        });

        // Combine all data
        const transactionsWithDetails: TransactionWithDetails[] = transactionData.map(transaction => ({
          ...transaction,
          customer: customerMap.get(transaction.rb_cust_id),
          items: itemsMap.get(transaction.rb_transaction_id) || [],
          type_details: transaction.transaction_type ? typeMap.get(transaction.transaction_type) : undefined
        }));

        setTransactions(transactionsWithDetails);
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [days]);

  return {
    transactions,
    loading,
    error,
    refetch: fetchTransactions
  };
}
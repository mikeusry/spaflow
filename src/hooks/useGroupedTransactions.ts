import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import type { TransactionWithDetails } from '@/types/transaction';

interface DayTransactions {
  date: string;
  displayDate: string;
  transactions: TransactionWithDetails[];
  quotes: TransactionWithDetails[];
  totalSales: number;
  totalQuotes: number;
  salesByLocation: Record<string, number>;
  salesByCategory: Record<string, number>;
  transactionCount: number;
  quoteCount: number;
}

interface GroupedTransactionsResult {
  today: DayTransactions | null;
  yesterday: DayTransactions | null;
  loading: boolean;
  error: string | null;
}

export function useGroupedTransactions(): GroupedTransactionsResult {
  const [result, setResult] = useState<GroupedTransactionsResult>({
    today: null,
    yesterday: null,
    loading: true,
    error: null
  });

  const fetchGroupedTransactions = async () => {
    try {
      setResult(prev => ({ ...prev, loading: true }));

      // Get today and yesterday date strings (same format as useSalesData)
      const today = new Date().toISOString().split('T')[0];
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];


      // Fetch transactions from yesterday and today using separate queries for better accuracy
      // Using transaction_close_date (the correct date field)
      const [todayResult, yesterdayResult] = await Promise.all([
        // Today's transactions
        supabase
          .from('rb_transactions')
          .select('*')
          .gte('transaction_close_date', `${today}T00:00:00`)
          .lt('transaction_close_date', `${today}T23:59:59`)
          .gt('transaction_total', 0)
          .order('transaction_close_date', { ascending: false }),

        // Yesterday's transactions
        supabase
          .from('rb_transactions')
          .select('*')
          .gte('transaction_close_date', `${yesterdayStr}T00:00:00`)
          .lt('transaction_close_date', `${yesterdayStr}T23:59:59`)
          .gt('transaction_total', 0)
          .order('transaction_close_date', { ascending: false })
      ]);

      if (todayResult.error) throw todayResult.error;
      if (yesterdayResult.error) throw yesterdayResult.error;

      // Deduplicate transactions by rb_transaction_id to avoid counting the same transaction multiple times
      const deduplicateTransactions = (transactions: any[]) => {
        const seen = new Map();
        return transactions.filter(transaction => {
          if (seen.has(transaction.rb_transaction_id)) {
            return false; // Skip duplicate
          }
          seen.set(transaction.rb_transaction_id, true);
          return true;
        });
      };

      const deduplicatedTodayData = deduplicateTransactions(todayResult.data || []);
      const deduplicatedYesterdayData = deduplicateTransactions(yesterdayResult.data || []);


      const transactionData = [
        ...deduplicatedTodayData,
        ...deduplicatedYesterdayData
      ];



      if (transactionData && transactionData.length > 0) {
        // Get related data
        const customerIds = [...new Set(transactionData.map(t => t.rb_cust_id).filter(Boolean))];
        const transactionIds = transactionData.map(t => t.rb_transaction_id);

        const [customers, items, types] = await Promise.all([
          supabase.from('rb_customers').select('*').in('cust_id', customerIds),
          supabase.from('rb_transaction_items').select('*').in('rb_transaction_id', transactionIds),
          supabase.from('rb_transaction_types').select('*')
        ]);

        // Create lookup maps
        const customerMap = new Map(customers.data?.map(c => [c.cust_id, c]) || []);
        const typeMap = new Map(types.data?.map(t => [t.type_code, t]) || []);

        // Group items by transaction
        const itemsMap = new Map<number, any[]>();
        items.data?.forEach(item => {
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

        // Group transactions by day using transaction_close_date instead of transaction_date
        const todayTransactions = transactionsWithDetails.filter(t => {
          return t.transaction_close_date && t.transaction_close_date.startsWith(today);
        });

        const yesterdayTransactions = transactionsWithDetails.filter(t => {
          return t.transaction_close_date && t.transaction_close_date.startsWith(yesterdayStr);
        });


        // Helper function to create day summary
        const createDaySummary = (allTransactions: TransactionWithDetails[], date: Date, displayName: string): DayTransactions => {
          // Separate quotes from completed sales
          const quotes = allTransactions.filter(t =>
            t.type_details?.type_code === 'Q' || t.transaction_type === 'Q'
          );
          const completedTransactions = allTransactions.filter(t =>
            t.type_details?.type_code !== 'Q' && t.transaction_type !== 'Q'
          );

          // Calculate totals for completed sales only
          const totalSales = completedTransactions.reduce((sum, t) => sum + t.transaction_total, 0);
          const totalQuotes = quotes.reduce((sum, t) => sum + t.transaction_total, 0);

          // Sales by location for completed transactions only
          const salesByLocation = completedTransactions.reduce((acc, t) => {
            const location = t.store_location_name || 'Unknown';
            acc[location] = (acc[location] || 0) + t.transaction_total;
            return acc;
          }, {} as Record<string, number>);

          // Sales by category for completed transactions only
          const salesByCategory = completedTransactions.reduce((acc, t) => {
            if (t.items && t.items.length > 0) {
              t.items.forEach(item => {
                const category = item.category || 'Unknown';
                const itemTotal = item.quantity * item.price;
                acc[category] = (acc[category] || 0) + itemTotal;
              });
            }
            return acc;
          }, {} as Record<string, number>);

          return {
            date: date.toISOString(),
            displayDate: displayName,
            transactions: completedTransactions,
            quotes: quotes,
            totalSales,
            totalQuotes,
            salesByLocation,
            salesByCategory,
            transactionCount: completedTransactions.length,
            quoteCount: quotes.length
          };
        };

        const todaySummary = todayTransactions.length > 0
          ? createDaySummary(todayTransactions, new Date(), 'Today')
          : null;

        const yesterdaySummary = yesterdayTransactions.length > 0
          ? createDaySummary(yesterdayTransactions, yesterday, 'Yesterday')
          : null;

        setResult({
          today: todaySummary,
          yesterday: yesterdaySummary,
          loading: false,
          error: null
        });
      } else {
        setResult({
          today: null,
          yesterday: null,
          loading: false,
          error: null
        });
      }

    } catch (err) {
      setResult(prev => ({
        ...prev,
        loading: false,
        error: err instanceof Error ? err.message : 'Failed to fetch transactions'
      }));
    }
  };

  useEffect(() => {
    fetchGroupedTransactions();
  }, []);

  return result;
}
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface TransactionTypeData {
  count: number;
  totalAmount: number;
  typeDescription?: string;
}

interface DailyData {
  date: string;
  totalAmount: number;
  transactionCount: number;
  byTransactionType: Record<string, TransactionTypeData>;
}

interface DailyBreakdownResult {
  dailyData: DailyData[];
  loading: boolean;
  error: string | null;
}

export function useDailyBreakdown(): DailyBreakdownResult {
  const [dailyData, setDailyData] = useState<DailyData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDailyBreakdown = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get past 7 days of dates (corrected)
      const dates: string[] = [];
      const today = new Date();
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        dates.push(date.toISOString().split('T')[0]);
      }

      console.log('📊 Today is:', today.toISOString().split('T')[0]);
      console.log('📊 Date range:', dates[0], 'to', dates[dates.length - 1]);

      console.log('📊 Fetching daily breakdown for dates:', dates);


      // Fetch all transactions for the past 7 days with proper JOIN
      const oldestDate = dates[0];
      const newestDate = dates[dates.length - 1];


      // Get transactions
      const { data: transactions, error: transError } = await supabase
        .from('rb_transactions')
        .select('transaction_close_date, transaction_total, transaction_type, rb_transaction_id')
        .gte('transaction_close_date', `${oldestDate}T00:00:00`)
        .lt('transaction_close_date', `${newestDate}T23:59:59`)
        .order('transaction_close_date', { ascending: false });

      if (transError) {
        throw transError;
      }

      // Get transaction types
      const { data: types, error: typesError } = await supabase
        .from('rb_transaction_types')
        .select('*');

      console.log('Transaction types table:', types);
      console.log('Sample transaction:', transactions?.[0]);

      console.log('📊 Raw transactions fetched:', transactions?.length || 0);

      // Process data by day
      const dailyResults: DailyData[] = dates.map(date => {
        // Filter transactions for this specific day
        const dayTransactions = transactions?.filter(t =>
          t.transaction_close_date && t.transaction_close_date.startsWith(date)
        ) || [];

        console.log(`📊 ${date}: ${dayTransactions.length} transactions`);

        // Debug: Show sample transaction types for this day
        if (dayTransactions.length > 0) {
          const sampleTypes = dayTransactions.slice(0, 5).map(t => t.transaction_type);
          console.log(`📊 ${date}: Sample transaction_type values:`, sampleTypes);
        }

        // Group by transaction type
        const byTransactionType: Record<string, TransactionTypeData> = {};
        let totalAmount = 0;

        dayTransactions.forEach(transaction => {
          const type = transaction.transaction_type || 'Unknown';
          const amount = transaction.transaction_total || 0;
          // Find matching type from types array
          const typeRecord = types?.find(t => t.type_code === type || t.id === type || t.transaction_type === type);
          const typeName = typeRecord?.type_name || typeRecord?.name || type;

          if (!byTransactionType[type]) {
            byTransactionType[type] = {
              count: 0,
              totalAmount: 0,
              typeDescription: typeName
            };
          }

          byTransactionType[type].count++;
          byTransactionType[type].totalAmount += amount;
          totalAmount += amount;
        });

        console.log(`📊 ${date}: Total amount = ${totalAmount}, Types:`, Object.keys(byTransactionType));

        return {
          date,
          totalAmount,
          transactionCount: dayTransactions.length,
          byTransactionType
        };
      });

      // Calculate 7-day total for logging
      const sevenDayTotal = dailyResults.reduce((sum, day) => sum + day.totalAmount, 0);
      console.log('📊 7-day total:', sevenDayTotal);

      setDailyData(dailyResults);

    } catch (err) {
      console.error('❌ Error fetching daily breakdown:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch daily breakdown');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDailyBreakdown();
  }, []);

  return {
    dailyData,
    loading,
    error
  };
}
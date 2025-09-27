import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface SalesMetrics {
  todaySales: number;
  wtdRevenue: number;
  mtdRevenue: number;
  ytdRevenue: number;
  transactionCount: number;
  mtdByLocation: Record<string, number>;
  mtdByCategory: Record<string, number>;
  lastUpdated: string;
}

interface StorePerformance {
  storeName: string;
  revenue: number;
  transactionCount: number;
  percentToGoal: number;
}

interface SalesRepPerformance {
  repName: string;
  revenue: number;
  goal: number;
  variance: number;
  percentToGoal: number;
}

export function useSalesData() {
  const [metrics, setMetrics] = useState<SalesMetrics>({
    todaySales: 0,
    wtdRevenue: 0,
    mtdRevenue: 0,
    ytdRevenue: 0,
    transactionCount: 0,
    mtdByLocation: {},
    mtdByCategory: {},
    lastUpdated: new Date().toISOString()
  });

  const [storePerformance, setStorePerformance] = useState<StorePerformance[]>([]);
  const [salesRepPerformance, setSalesRepPerformance] = useState<SalesRepPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSalesMetrics = async () => {
    try {
      console.log('🚀 useSalesData - Fetching September MTD (sum of all September days)...');

      const today = new Date().toISOString().split('T')[0];

      // Calculate week start (Monday)
      const now = new Date();
      const dayOfWeek = now.getDay();
      const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Sunday = 0, so 6 days back to Monday
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - daysToMonday);
      const weekStartDate = weekStart.toISOString().split('T')[0];

      // Fix month calculation to use SQL-style month (1-12, not 0-11)
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear();
      const currentMonth = currentDate.getMonth() + 1; // Convert to 1-12 for SQL compatibility

      console.log('useSalesData - Current date info:', {
        currentYear,
        currentMonth,
        jsMonth: currentDate.getMonth(),
        actualDate: currentDate
      });

      const monthStart = new Date(currentYear, currentDate.getMonth(), 1).toISOString().split('T')[0];
      const yearStart = new Date(currentYear, 0, 1).toISOString().split('T')[0];

      // Verify September 2024 calculation
      const september2024Start = '2024-09-01';
      const isCurrentlySeptember2024 = currentMonth === 9 && currentYear === 2024;

      console.log('useSalesData - Date ranges:', { today, weekStartDate, monthStart, yearStart });
      console.log('useSalesData - Month start calculation:', monthStart);
      console.log('useSalesData - Expected September start:', september2024Start);
      console.log('useSalesData - Are we in September 2024?', isCurrentlySeptember2024);
      console.log('useSalesData - Month start matches September?', monthStart === september2024Start);

      // Deduplication function to avoid counting same transaction multiple times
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

      // Today's sales - using same approach as useGroupedTransactions
      const { data: todayData, error: todayError } = await supabase
        .from('rb_transactions')
        .select('*')
        .gte('transaction_close_date', `${today}T00:00:00`)
        .lt('transaction_close_date', `${today}T23:59:59`)
        .gt('transaction_total', 0)
        .limit(5000)
        .order('transaction_close_date', { ascending: false });

      if (todayError) throw todayError;
      console.log('useSalesData - Today raw data count:', todayData?.length || 0);

      // Deduplicate transactions by rb_transaction_id (same as useGroupedTransactions)
      const deduplicatedTodayData = deduplicateTransactions(todayData || []);
      console.log('useSalesData - Today after dedup:', deduplicatedTodayData.length);

      // Filter out quotes using transaction_type directly (no joins like useGroupedTransactions)
      const todayCompletedSales = deduplicatedTodayData.filter(t => t.transaction_type !== 'Q');
      console.log('useSalesData - Today after quote filter:', todayCompletedSales.length);

      const todaySales = todayCompletedSales.reduce((sum, t) => sum + (t.transaction_total || 0), 0);
      console.log('useSalesData - Today sales total:', todaySales);

      // WTD (Week-to-Date) sales - using same approach as useGroupedTransactions
      const { data: wtdData, error: wtdError } = await supabase
        .from('rb_transactions')
        .select('*')
        .gte('transaction_close_date', `${weekStartDate}T00:00:00`)
        .gt('transaction_total', 0)
        .limit(5000)
        .order('transaction_close_date', { ascending: false });

      if (wtdError) throw wtdError;
      console.log('useSalesData - WTD raw data count:', wtdData?.length || 0);

      const deduplicatedWtdData = deduplicateTransactions(wtdData || []);
      const wtdCompletedSales = deduplicatedWtdData.filter(t => t.transaction_type !== 'Q');
      const wtdRevenue = wtdCompletedSales.reduce((sum, t) => sum + (t.transaction_total || 0), 0);
      console.log('useSalesData - WTD sales total:', wtdRevenue);

      // Test query to see total available MTD transactions
      const { data: mtdTestData, count: mtdTestCount } = await supabase
        .from('rb_transactions')
        .select('*', { count: 'exact' })
        .gte('transaction_close_date', `${monthStart}T00:00:00`)
        .gt('transaction_total', 0);

      console.log('useSalesData - MTD TEST: Total transactions available this month:', mtdTestCount);
      console.log('useSalesData - MTD TEST: Sample of first few:', mtdTestData?.slice(0, 3).map(t => ({
        id: t.rb_transaction_id,
        date: t.transaction_close_date,
        total: t.transaction_total,
        type: t.transaction_type
      })));

      // Direct SQL equivalent test for September 2024
      if (isCurrentlySeptember2024) {
        const { data: septTestData } = await supabase
          .rpc('get_september_total', {});

        console.log('useSalesData - September SQL test result:', septTestData);
      }

      // MTD: Get ALL September 2024 transactions (like summing all daily totals)
      console.log('📊 Fetching ALL September 2024 transactions...');

      const { data: allSeptemberData, error: mtdError } = await supabase
        .from('rb_transactions')
        .select('rb_transaction_id, transaction_total, transaction_type, transaction_close_date')
        .gte('transaction_close_date', '2024-09-01T00:00:00')
        .lt('transaction_close_date', '2024-10-01T00:00:00')
        .gt('transaction_total', 0)
        .limit(100000); // Increased limit to get ALL transactions

      if (mtdError) {
        console.error('❌ MTD Query Error:', mtdError);
        throw mtdError;
      }

      console.log('📊 September raw transactions:', allSeptemberData?.length || 0);

      // Deduplicate and filter quotes (same logic as transactions page)
      const deduplicatedSeptData = deduplicateTransactions(allSeptemberData || []);
      const septemberCompletedSales = deduplicatedSeptData.filter(t => t.transaction_type !== 'Q');
      const mtdRevenue = septemberCompletedSales.reduce((sum, t) => sum + (t.transaction_total || 0), 0);

      console.log('📊 September final MTD:', {
        rawCount: allSeptemberData?.length || 0,
        afterDedup: deduplicatedSeptData.length,
        afterQuoteFilter: septemberCompletedSales.length,
        totalRevenue: mtdRevenue
      });

      // Calculate MTD by location using September data
      const mtdByLocation = septemberCompletedSales.reduce((acc, t) => {
        const location = t.store_location_name || 'Unknown';
        acc[location] = (acc[location] || 0) + t.transaction_total;
        return acc;
      }, {} as Record<string, number>);

      // Get transaction items for category breakdown using September data
      const septemberTransactionIds = septemberCompletedSales.map(t => t.rb_transaction_id);
      let mtdByCategory = {} as Record<string, number>;

      if (septemberTransactionIds.length > 0) {
        const { data: itemsData } = await supabase
          .from('rb_transaction_items')
          .select('category, quantity, price')
          .in('rb_transaction_id', septemberTransactionIds);

        mtdByCategory = itemsData?.reduce((acc, item) => {
          const category = item.category || 'Unknown';
          const itemTotal = item.quantity * item.price;
          acc[category] = (acc[category] || 0) + itemTotal;
          return acc;
        }, {} as Record<string, number>) || {};
      }

      // YTD sales - using same approach as useGroupedTransactions
      const { data: ytdData, error: ytdError } = await supabase
        .from('rb_transactions')
        .select('*')
        .gte('transaction_close_date', `${yearStart}T00:00:00`)
        .gt('transaction_total', 0)
        .limit(20000)
        .order('transaction_close_date', { ascending: false });

      if (ytdError) throw ytdError;
      console.log('useSalesData - YTD raw data count:', ytdData?.length || 0);

      const deduplicatedYtdData = deduplicateTransactions(ytdData || []);
      const ytdCompletedSales = deduplicatedYtdData.filter(t => t.transaction_type !== 'Q');
      const ytdRevenue = ytdCompletedSales.reduce((sum, t) => sum + (t.transaction_total || 0), 0);
      console.log('useSalesData - YTD sales total:', ytdRevenue);

      // Transaction count today (completed sales only)
      const transactionCount = todayCompletedSales.length;

      console.log('🎯 FINAL September MTD Total:', mtdRevenue);

      setMetrics({
        todaySales,
        wtdRevenue,
        mtdRevenue,
        ytdRevenue,
        transactionCount,
        mtdByLocation,
        mtdByCategory,
        lastUpdated: new Date().toISOString()
      });

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch sales metrics');
    }
  };

  const fetchStorePerformance = async () => {
    try {
      // Get all historical data where store_location_name is populated
      const { data: storeData } = await supabase
        .from('rb_transactions')
        .select('store_location_name, transaction_total')
        .not('store_location_name', 'is', null)
        .neq('store_location_name', '')
        .gt('transaction_total', 0);

      if (storeData) {
        const storeMap = new Map<string, { revenue: number; count: number }>();

        storeData.forEach(transaction => {
          const storeName = transaction.store_location_name;
          const current = storeMap.get(storeName) || { revenue: 0, count: 0 };
          storeMap.set(storeName, {
            revenue: current.revenue + (transaction.transaction_total || 0),
            count: current.count + 1
          });
        });

        // Store goals based on your daily report
        const storeGoals: Record<string, number> = {
          'Buford': 352213,
          'Athens': 297605,
          'Warehouse Beth': 348234, // Warehouse
          'Kennesaw': 352213, // Using Buford as placeholder
          'Alpharetta': 394226,
          'Augusta': 122257,
          'Newnan': 163342,
          'Oconee': 108447
        };

        const performance: StorePerformance[] = Array.from(storeMap.entries())
          .map(([storeName, data]) => {
            const goal = storeGoals[storeName] || 200000; // Default goal
            return {
              storeName,
              revenue: data.revenue,
              transactionCount: data.count,
              percentToGoal: (data.revenue / goal) * 100
            };
          })
          .sort((a, b) => b.revenue - a.revenue);

        setStorePerformance(performance);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch store performance');
    }
  };

  const fetchSalesRepPerformance = async () => {
    try {
      // Get all historical data where sales_rep_name is populated
      const { data: repData } = await supabase
        .from('rb_transactions')
        .select('sales_rep_name, transaction_total')
        .not('sales_rep_name', 'is', null)
        .neq('sales_rep_name', '')
        .gt('transaction_total', 0);

      if (repData) {
        const repMap = new Map<string, number>();

        repData.forEach(transaction => {
          const repName = transaction.sales_rep_name;
          const current = repMap.get(repName) || 0;
          repMap.set(repName, current + (transaction.transaction_total || 0));
        });

        // Sales rep goals based on your daily report (MTD goals)
        const repGoals: Record<string, number> = {
          'Durand. Cheryleen': 93460,
          'Martin. Jodi': 170420,
          'Shedd. Brian': 50000,
          'Armento. Ronnie': 143116,
          'Tillman. Timothy': 54608,
          'Brooks. Joseph': 225028,
          'Jensen. Donna': 170420,
          'Cannington. Katie': 134416,
          'Cheshier. Larry': 115812,
          'Sanford. Glen': 115812,
          'Wheaton. David': 115812,
          'Hughes. Carter': 156768,
          'Ruffulo. Mike': 184072,
          'Orozco. Nicole': 184072,
          'Feggeler. Richard': 179120,
          'Hall. Colleen': 148068
        };

        const performance: SalesRepPerformance[] = Array.from(repMap.entries())
          .map(([repName, revenue]) => {
            // Try to match rep name with goals
            const goalKey = Object.keys(repGoals).find(key =>
              key.toLowerCase().includes(repName.split('.')[0].toLowerCase()) ||
              repName.toLowerCase().includes(key.split('.')[0].toLowerCase())
            );
            const goal = goalKey ? repGoals[goalKey] : 120000; // Default goal

            return {
              repName,
              revenue,
              goal,
              variance: revenue - goal,
              percentToGoal: (revenue / goal) * 100
            };
          })
          .sort((a, b) => b.revenue - a.revenue);

        setSalesRepPerformance(performance);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch sales rep performance');
    }
  };

  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      console.log('🔄 useSalesData - useEffect triggered, fetching all data...');
      await Promise.all([
        fetchSalesMetrics(),
        fetchStorePerformance(),
        fetchSalesRepPerformance()
      ]);
      setLoading(false);
      console.log('✅ useSalesData - All data fetched and loading complete');
    };

    fetchAllData();

    // Auto-refresh every 15 minutes
    const interval = setInterval(fetchAllData, 15 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return {
    metrics,
    storePerformance,
    salesRepPerformance,
    loading,
    error,
    refetch: () => {
      fetchSalesMetrics();
      fetchStorePerformance();
      fetchSalesRepPerformance();
    }
  };
}
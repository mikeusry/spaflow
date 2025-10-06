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
      console.log('🚀 useSalesData - fetchSalesMetrics CALLED at', new Date().toISOString());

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


      const monthStart = new Date(currentYear, currentDate.getMonth(), 1).toISOString().split('T')[0];
      const yearStart = new Date(currentYear, 0, 1).toISOString().split('T')[0];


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

      // Deduplicate transactions by rb_transaction_id (same as useGroupedTransactions)
      const deduplicatedTodayData = deduplicateTransactions(todayData || []);

      // Filter out quotes using transaction_type directly (no joins like useGroupedTransactions)
      const todayCompletedSales = deduplicatedTodayData.filter(t => t.transaction_type !== 'Q');

      const todaySales = todayCompletedSales.reduce((sum, t) => sum + (t.transaction_total || 0), 0);

      // WTD (Week-to-Date) sales - using same approach as useGroupedTransactions
      const { data: wtdData, error: wtdError } = await supabase
        .from('rb_transactions')
        .select('*')
        .gte('transaction_close_date', `${weekStartDate}T00:00:00`)
        .gt('transaction_total', 0)
        .limit(5000)
        .order('transaction_close_date', { ascending: false });

      if (wtdError) throw wtdError;

      const deduplicatedWtdData = deduplicateTransactions(wtdData || []);
      const wtdCompletedSales = deduplicatedWtdData.filter(t => t.transaction_type !== 'Q');
      const wtdRevenue = wtdCompletedSales.reduce((sum, t) => sum + (t.transaction_total || 0), 0);

      // MTD: Get current month transactions with proper date bounds
      // CRITICAL: Must paginate to get ALL records (Supabase 1000 row limit)
      const nextMonth = currentMonth === 12 ? 1 : currentMonth + 1;
      const nextMonthYear = currentMonth === 12 ? currentYear + 1 : currentYear;
      const monthEnd = `${nextMonthYear}-${String(nextMonth).padStart(2, '0')}-01T00:00:00`;

      console.log('📅 MTD Query - Fetching ALL records with pagination...');

      let allMtdData: any[] = [];
      let mtdFrom = 0;
      const mtdPageSize = 1000;
      let mtdHasMore = true;

      while (mtdHasMore) {
        const { data: mtdPageData, error: mtdError } = await supabase
          .from('rb_transactions')
          .select('rb_transaction_id, transaction_total, transaction_type, transaction_close_date, store_location_name')
          .gte('transaction_close_date', `${monthStart}T00:00:00`)
          .lt('transaction_close_date', monthEnd)
          .gt('transaction_total', 0)
          .range(mtdFrom, mtdFrom + mtdPageSize - 1)
          .order('transaction_close_date', { ascending: false });

        if (mtdError) throw mtdError;

        if (mtdPageData && mtdPageData.length > 0) {
          allMtdData = [...allMtdData, ...mtdPageData];
          console.log(`📦 MTD: Fetched ${mtdPageData.length} records, total: ${allMtdData.length}`);
          mtdFrom += mtdPageSize;
          mtdHasMore = mtdPageData.length === mtdPageSize;
        } else {
          mtdHasMore = false;
        }
      }

      const mtdData = allMtdData;
      console.log(`✅ MTD: Finished fetching ${mtdData.length} total records`);

      // Deduplicate transactions by rb_transaction_id (same as useGroupedTransactions)
      const deduplicatedMtdData = deduplicateTransactions(mtdData || []);

      // Filter out quotes using transaction_type directly
      const mtdCompletedSales = deduplicatedMtdData.filter(t => t.transaction_type !== 'Q');
      const mtdRevenue = mtdCompletedSales.reduce((sum, t) => sum + (t.transaction_total || 0), 0);

      // Calculate MTD by location using current month data
      const mtdByLocation = mtdCompletedSales.reduce((acc, t) => {
        const location = t.store_location_name || 'Unknown';
        acc[location] = (acc[location] || 0) + t.transaction_total;
        return acc;
      }, {} as Record<string, number>);

      // Get transaction items for category breakdown using current month completed sales
      const mtdTransactionIds = mtdCompletedSales.map(t => t.rb_transaction_id);
      let mtdByCategory = {} as Record<string, number>;

      if (mtdTransactionIds.length > 0) {
        const { data: itemsData } = await supabase
          .from('rb_transaction_items')
          .select('category, quantity, price')
          .in('rb_transaction_id', mtdTransactionIds);

        mtdByCategory = itemsData?.reduce((acc, item) => {
          const category = item.category || 'Unknown';
          const itemTotal = item.quantity * item.price;
          acc[category] = (acc[category] || 0) + itemTotal;
          return acc;
        }, {} as Record<string, number>) || {};
      }

      // YTD sales - with proper date bounds (January 1 to end of current year)
      // CRITICAL: Supabase has 1000 row default limit - must paginate!
      const yearEnd = `${currentYear + 1}-01-01T00:00:00`;

      console.log('🗓️ YTD Query - Fetching ALL records with pagination...');

      let allYtdData: any[] = [];
      let from = 0;
      const pageSize = 1000;
      let hasMore = true;

      while (hasMore) {
        const { data: pageData, error: ytdError } = await supabase
          .from('rb_transactions')
          .select('rb_transaction_id, transaction_total, transaction_type, transaction_close_date')
          .gte('transaction_close_date', `${yearStart}T00:00:00`)
          .lt('transaction_close_date', yearEnd)
          .gt('transaction_total', 0)
          .range(from, from + pageSize - 1)
          .order('transaction_close_date', { ascending: false });

        if (ytdError) throw ytdError;

        if (pageData && pageData.length > 0) {
          allYtdData = [...allYtdData, ...pageData];
          console.log(`📦 YTD: Fetched ${pageData.length} records, total: ${allYtdData.length}`);
          from += pageSize;
          hasMore = pageData.length === pageSize;
        } else {
          hasMore = false;
        }
      }

      const ytdData = allYtdData;
      console.log(`✅ YTD: Finished fetching ${ytdData.length} total records`);

      const deduplicatedYtdData = deduplicateTransactions(ytdData || []);
      const ytdCompletedSales = deduplicatedYtdData.filter(t => t.transaction_type !== 'Q');
      const ytdRevenue = ytdCompletedSales.reduce((sum, t) => sum + (t.transaction_total || 0), 0);

      console.log('💰 YTD Final Calculation:', {
        rawRecords: ytdData?.length || 0,
        afterDedup: deduplicatedYtdData.length,
        afterQuoteFilter: ytdCompletedSales.length,
        totalRevenue: ytdRevenue,
        formatted: `$${ytdRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      });

      // Transaction count today (completed sales only)
      const transactionCount = todayCompletedSales.length;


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
      await Promise.all([
        fetchSalesMetrics(),
        fetchStorePerformance(),
        fetchSalesRepPerformance()
      ]);
      setLoading(false);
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
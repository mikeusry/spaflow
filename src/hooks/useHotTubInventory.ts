import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export interface HotTubInventoryItem {
  id: number;
  rb_inventory_id: number;
  part_number: string;
  description: string;
  vendor: string;
  category: string;
  quantity_in_stock: number;
  retail_price: number;
  cost_price: number;
  total_value: number;
  msrp: number;
  last_sale_date: string | null;
  last_received_date: string | null;
  web_enabled: boolean;
  barcode: string | null;
  units_per_case: number | null;
  min_reorder_quantity: number | null;
  taxable: boolean;
  created_at: string;
  updated_at: string;
}

export function useHotTubInventory() {
  const [inventory, setInventory] = useState<HotTubInventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHotTubInventory = async () => {
    try {
      setLoading(true);

      const { data, error: inventoryError } = await supabase
        .from('rb_inventory')
        .select('*')
        .eq('category', 'HOT TUB')
        .order('description', { ascending: true });

      if (inventoryError) throw inventoryError;

      setInventory(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch hot tub inventory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHotTubInventory();
  }, []);

  return {
    inventory,
    loading,
    error,
    refetch: fetchHotTubInventory
  };
}
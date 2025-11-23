import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { generateBarcode } from '@/utils/barcode';

interface Product {
    id: string;
    user_id: string;
    name: string;
    category?: string;
    brand?: string;
    size?: string;
    color?: string;
    price: number;
    stock_quantity: number;
    reorder_level: number;
    barcode?: string;
    sku?: string;
    unit?: string;
    created_at?: string;
    updated_at?: string;
}

interface InventoryItem extends Product {
    stock: number;
    quantity: number;
    minStock: number;
}

interface UseInventoryReturn {
    inventory: InventoryItem[];
    loading: boolean;
    error: string | null;
    addItem: (item: Partial<InventoryItem>) => Promise<Product | undefined>;
    updateItem: (id: string, updates: Partial<InventoryItem>) => Promise<void>;
    deleteItem: (id: string) => Promise<void>;
    getLowStockItems: () => InventoryItem[];
}

/**
 * useInventory - Hook to manage shoe shop inventory from Supabase products table
 * Filters products by user_id to show only the current user's inventory
 */
export const useInventory = (): UseInventoryReturn => {
    const { user } = useAuth();
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch inventory from Supabase
    useEffect(() => {
        if (!user) {
            setInventory([]);
            setLoading(false);
            return;
        }

        const fetchInventory = async () => {
            try {
                setLoading(true);
                const { data, error: fetchError } = await supabase
                    .from('products')
                    .select('*')
                    .eq('user_id', user.id)
                    .order('name', { ascending: true });

                if (fetchError) {
                    throw fetchError;
                }

                // Map database fields to expected component structure
                const mappedInventory: InventoryItem[] = (data || []).map(item => ({
                    ...item,
                    stock: item.stock_quantity || 0,
                    quantity: item.stock_quantity || 0,
                    minStock: item.reorder_level || 5,
                }));

                setInventory(mappedInventory);
                setError(null);
            } catch (err: any) {
                console.error('Error fetching inventory:', err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchInventory();

        // Set up real-time subscription for inventory changes
        const subscription = supabase
            .channel('inventory_changes')
            .on('postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'products',
                    filter: `user_id=eq.${user.id}`
                },
                (payload) => {
                    console.log('Inventory change detected:', payload);
                    fetchInventory(); // Refetch on any change
                }
            )
            .subscribe();

        return () => {
            subscription.unsubscribe();
        };
    }, [user]);

    // Add new inventory item
    const addItem = async (item: Partial<InventoryItem>): Promise<Product | undefined> => {
        if (!user) {
            throw new Error('User not authenticated');
        }

        try {
            const newItem: Partial<Product> = {
                user_id: user.id,
                name: item.name || '',
                category: item.category,
                brand: item.brand || null,
                size: item.size || null,
                color: item.color || null,
                price: item.price || 0,
                stock_quantity: item.stock || item.quantity || 0,
                reorder_level: item.minStock || item.reorderLevel || 5,
                barcode: item.barcode || generateBarcode(item.category, item.name),
                sku: item.sku || item.barcode || generateBarcode(item.category, item.name),
                unit: item.unit || 'pcs',
            };

            const { data, error: insertError } = await supabase
                .from('products')
                .insert(newItem)
                .select()
                .single();

            if (insertError) {
                throw insertError;
            }

            return data as Product;
        } catch (err: any) {
            console.error('Error adding item:', err);
            throw err;
        }
    };

    // Update inventory item
    const updateItem = async (id: string, updates: Partial<InventoryItem>): Promise<void> => {
        if (!user) {
            throw new Error('User not authenticated');
        }

        try {
            const updateData: Partial<Product> = {
                name: updates.name,
                category: updates.category,
                brand: updates.brand,
                size: updates.size,
                color: updates.color,
                price: updates.price,
                stock_quantity: updates.stock !== undefined ? updates.stock : updates.stock_quantity,
                reorder_level: updates.minStock !== undefined ? updates.minStock : updates.reorder_level,
                barcode: updates.barcode,
                updated_at: new Date().toISOString(),
            };

            // Remove undefined values
            Object.keys(updateData).forEach(key => {
                if (updateData[key as keyof Product] === undefined) {
                    delete updateData[key as keyof Product];
                }
            });

            const { error: updateError } = await supabase
                .from('products')
                .update(updateData)
                .eq('id', id)
                .eq('user_id', user.id); // Ensure user can only update their own products

            if (updateError) {
                throw updateError;
            }
        } catch (err: any) {
            console.error('Error updating item:', err);
            throw err;
        }
    };

    // Delete inventory item
    const deleteItem = async (id: string): Promise<void> => {
        if (!user) {
            throw new Error('User not authenticated');
        }

        try {
            const { error: deleteError } = await supabase
                .from('products')
                .delete()
                .eq('id', id)
                .eq('user_id', user.id); // Ensure user can only delete their own products

            if (deleteError) {
                throw deleteError;
            }
        } catch (err: any) {
            console.error('Error deleting item:', err);
            throw err;
        }
    };

    // Get items with low stock
    const getLowStockItems = (): InventoryItem[] => {
        return inventory.filter(item =>
            item.stock <= (item.minStock || item.reorderLevel || 5)
        );
    };

    return {
        inventory,
        loading,
        error,
        addItem,
        updateItem,
        deleteItem,
        getLowStockItems
    };
};

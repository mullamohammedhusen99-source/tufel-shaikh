import { useState, useEffect } from 'react';

interface SalesDataPoint {
    name: string;
    sales: number;
}

interface TopSellingItem {
    name: string;
    quantity: number;
}

interface UseReportsReturn {
    salesData: SalesDataPoint[];
    getTopSellingItems: () => TopSellingItem[];
}

export const useReports = (): UseReportsReturn => {
    const [salesData, setSalesData] = useState<SalesDataPoint[]>([]);

    useEffect(() => {
        // Mock data for charts
        const data: SalesDataPoint[] = [
            { name: 'Mon', sales: 4000 },
            { name: 'Tue', sales: 3000 },
            { name: 'Wed', sales: 2000 },
            { name: 'Thu', sales: 2780 },
            { name: 'Fri', sales: 1890 },
            { name: 'Sat', sales: 2390 },
            { name: 'Sun', sales: 3490 },
        ];
        setSalesData(data);
    }, []);

    const getTopSellingItems = (): TopSellingItem[] => {
        return [
            { name: 'Nike Air Max', quantity: 45 },
            { name: 'Adidas Ultraboost', quantity: 32 },
            { name: 'Puma T-Shirt', quantity: 28 },
        ];
    };

    return {
        salesData,
        getTopSellingItems
    };
};

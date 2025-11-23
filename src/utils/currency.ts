export const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
    }).format(amount);
};

export const parseCurrency = (value: string): number => {
    const cleaned = value.replace(/[^\d.-]/g, '');
    return parseFloat(cleaned) || 0;
};

export const formatCompactNumber = (num: number): string => {
    return new Intl.NumberFormat('en-IN', {
        notation: "compact",
        compactDisplay: "short"
    }).format(num);
};

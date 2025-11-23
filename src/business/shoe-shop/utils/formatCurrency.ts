/**
 * Formats a number as Indian Rupee (INR).
 * @param amount - The amount to format
 * @returns Formatted currency string (e.g., ₹1,234.56)
 */
export const formatCurrency = (amount: number | string): string => {
    const value = parseFloat(amount.toString()) || 0;
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(value);
};

/**
 * Formats a large number with suffixes (K, M, Cr).
 * @param num - Number to format
 * @returns Formatted compact number string
 */
export const formatCompactNumber = (num: number): string => {
    return new Intl.NumberFormat('en-IN', {
        notation: "compact",
        compactDisplay: "short"
    }).format(num);
};

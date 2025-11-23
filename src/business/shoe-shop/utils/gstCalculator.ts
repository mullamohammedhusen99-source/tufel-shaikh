interface GSTResult {
    gstAmount: number;
    totalPrice: number;
}

interface BasePriceResult {
    basePrice: number;
    gstAmount: number;
}

/**
 * Calculates GST amount and total price.
 * @param basePrice - The price before tax
 * @param gstRate - GST percentage (e.g., 18 for 18%)
 * @returns Object containing gstAmount and totalPrice
 */
export const calculateGST = (basePrice: number | string, gstRate: number | string): GSTResult => {
    const price = parseFloat(basePrice.toString()) || 0;
    const rate = parseFloat(gstRate.toString()) || 0;

    const gstAmount = (price * rate) / 100;
    const totalPrice = price + gstAmount;

    return {
        gstAmount: parseFloat(gstAmount.toFixed(2)),
        totalPrice: parseFloat(totalPrice.toFixed(2))
    };
};

/**
 * Reverse calculates base price from total price (inclusive of GST).
 * @param totalPrice - The price including tax
 * @param gstRate - GST percentage
 * @returns Object containing basePrice and gstAmount
 */
export const calculateBasePrice = (totalPrice: number | string, gstRate: number | string): BasePriceResult => {
    const total = parseFloat(totalPrice.toString()) || 0;
    const rate = parseFloat(gstRate.toString()) || 0;

    const basePrice = total / (1 + rate / 100);
    const gstAmount = total - basePrice;

    return {
        basePrice: parseFloat(basePrice.toFixed(2)),
        gstAmount: parseFloat(gstAmount.toFixed(2))
    };
};

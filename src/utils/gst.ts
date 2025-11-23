interface GSTCalculation {
    baseAmount: number;
    gstAmount: number;
    totalAmount: number;
    cgst: number;
    sgst: number;
}

export const calculateGST = (amount: number, gstRate: number = 18): GSTCalculation => {
    const baseAmount = amount;
    const gstAmount = (baseAmount * gstRate) / 100;
    const totalAmount = baseAmount + gstAmount;
    const cgst = gstAmount / 2;
    const sgst = gstAmount / 2;

    return {
        baseAmount,
        gstAmount,
        totalAmount,
        cgst,
        sgst,
    };
};

export const calculateGSTFromTotal = (totalAmount: number, gstRate: number = 18): GSTCalculation => {
    const baseAmount = totalAmount / (1 + gstRate / 100);
    const gstAmount = totalAmount - baseAmount;
    const cgst = gstAmount / 2;
    const sgst = gstAmount / 2;

    return {
        baseAmount,
        gstAmount,
        totalAmount,
        cgst,
        sgst,
    };
};

import { createContext, useContext, useState, ReactNode } from 'react';

// Define types here to avoid circular dependencies
export interface InvoiceItem {
    product_name: string;
    description: string;
    quantity: number;
    unit_price: number;
    tax_percent: number;
    total: number;
}

export interface Invoice {
    id: string;
    invoice_number: string;
    invoice_date: string;
    customer_name: string;
    customer_phone?: string;
    total_amount: number;
    payment_status: string;
    payment_mode: string;
    items: InvoiceItem[];
}

interface DemoContextType {
    invoicesCreated: number;
    productsAdded: number;
    invoices: Invoice[];
    addInvoice: (invoice: Invoice) => void;
    canCreateInvoice: () => boolean;
    canAddProduct: () => boolean;
    incrementInvoices: () => void;
    incrementProducts: () => void;
    showSubscriptionPopup: boolean;
    setShowSubscriptionPopup: (show: boolean) => void;
}

const DemoContext = createContext<DemoContextType | undefined>(undefined);

export const DemoProvider = ({ children }: { children: ReactNode }) => {
    const [invoicesCreated, setInvoicesCreated] = useState(0);
    const [productsAdded, setProductsAdded] = useState(0);
    const [showSubscriptionPopup, setShowSubscriptionPopup] = useState(false);
    const [invoices, setInvoices] = useState<Invoice[]>([]);

    const canCreateInvoice = () => {
        if (invoicesCreated >= 1) {
            setShowSubscriptionPopup(true);
            return false;
        }
        return true;
    };

    const canAddProduct = () => {
        if (productsAdded >= 1) {
            setShowSubscriptionPopup(true);
            return false;
        }
        return true;
    };

    const incrementInvoices = () => {
        setInvoicesCreated(prev => prev + 1);
    };

    const incrementProducts = () => {
        setProductsAdded(prev => prev + 1);
    };

    const addInvoice = (invoice: Invoice) => {
        setInvoices(prev => [invoice, ...prev]);
        incrementInvoices();
    };

    return (
        <DemoContext.Provider
            value={{
                invoicesCreated,
                productsAdded,
                invoices,
                addInvoice,
                canCreateInvoice,
                canAddProduct,
                incrementInvoices,
                incrementProducts,
                showSubscriptionPopup,
                setShowSubscriptionPopup,
            }}
        >
            {children}
        </DemoContext.Provider>
    );
};

export const useDemo = () => {
    const context = useContext(DemoContext);
    if (!context) {
        throw new Error('useDemo must be used within DemoProvider');
    }
    return context;
};

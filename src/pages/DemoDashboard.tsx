import { Routes, Route } from "react-router-dom";
import { DemoProvider } from "@/contexts/DemoContext";
import DemoDashboardLayout from "@/components/dashboard/DemoDashboardLayout";
import DemoHome from "./demo/DemoHome";
import DemoInvoices from "./demo/DemoInvoices";
import DemoInvoiceCreate from "./demo/DemoInvoiceCreate";
import DemoProducts from "./demo/DemoProducts";

const DemoDashboard = () => {
    return (
        <DemoProvider>
            <DemoDashboardLayout>
                <Routes>
                    <Route path="/" element={<DemoHome />} />
                    <Route path="/invoices" element={<DemoInvoices />} />
                    <Route path="/invoices/new" element={<DemoInvoiceCreate />} />
                    <Route path="/products" element={<DemoProducts />} />
                </Routes>
            </DemoDashboardLayout>
        </DemoProvider>
    );
};

export default DemoDashboard;

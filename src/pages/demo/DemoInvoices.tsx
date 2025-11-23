import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Download } from "lucide-react";
import { useDemo, Invoice } from "@/contexts/DemoContext";
import { toast } from "sonner";
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { generateEnhancedPDF } from "@/lib/pdfGenerator";

const DemoInvoices = () => {
    const { canCreateInvoice, invoices } = useDemo();
    const [searchTerm, setSearchTerm] = useState("");

    const handleCreateInvoice = (e: React.MouseEvent) => {
        if (!canCreateInvoice()) {
            e.preventDefault();
            return;
        }
    };

    const handleDownloadPDF = (invoice: Invoice) => {
        try {
            // Create a mock template
            const template = {
                header_text: "PAVILO Demo",
                footer_text: "Thank you for your business!",
                show_customer_address: true,
                show_customer_phone: true,
                show_customer_email: false,
                show_invoice_notes: false,
                invoice_language: "english"
            };

            // Convert demo invoice to PDF generator format
            const pdfInvoice = {
                invoice_number: invoice.invoice_number,
                invoice_date: invoice.invoice_date,
                customer_name: invoice.customer_name,
                customer_phone: invoice.customer_phone,
                customer_address: "",
                subtotal: invoice.total_amount,
                discount_amount: 0,
                tax_amount: 0,
                total_amount: invoice.total_amount,
                notes: ""
            };

            // Generate PDF using the same function as the original
            const pdf = generateEnhancedPDF(pdfInvoice, invoice.items, template);
            const pdfFileName = `invoice-${invoice.invoice_number}.pdf`;

            pdf.save(pdfFileName);
            toast.success("Invoice downloaded successfully!");
        } catch (error) {
            console.error("PDF generation error:", error);
            toast.error("Failed to generate PDF. Please try again.");
        }
    };

    const filteredInvoices = invoices.filter((inv) =>
        inv.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.customer_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Invoices</h2>
                    <p className="text-muted-foreground">
                        Manage your invoices (Demo: 1 invoice limit)
                    </p>
                </div>
                <Link to="/demo/invoices/new" onClick={handleCreateInvoice}>
                    <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        Create Invoice
                    </Button>
                </Link>
            </div>

            <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search invoices..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-sm"
                />
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Invoice Number</TableHead>
                            <TableHead>Invoice Date</TableHead>
                            <TableHead>Customer Name</TableHead>
                            <TableHead>Payment Mode</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                            <TableHead>Payment Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {filteredInvoices.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center text-muted-foreground h-32">
                                    No invoices yet. Create your first invoice!
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredInvoices.map((invoice) => (
                                <TableRow key={invoice.id}>
                                    <TableCell>{invoice.invoice_number}</TableCell>
                                    <TableCell>{new Date(invoice.invoice_date).toLocaleDateString()}</TableCell>
                                    <TableCell>{invoice.customer_name}</TableCell>
                                    <TableCell className="capitalize">{invoice.payment_mode}</TableCell>
                                    <TableCell className="text-right">₹{invoice.total_amount.toFixed(2)}</TableCell>

                                    <TableCell>
                                        <Badge variant={
                                            invoice.payment_status === "paid"
                                                ? "default"
                                                : invoice.payment_status === "pending"
                                                    ? "secondary"
                                                    : "destructive"
                                        }>
                                            {invoice.payment_status}
                                        </Badge>
                                    </TableCell>

                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleDownloadPDF(invoice)}
                                                title="Download PDF"
                                            >
                                                <Download className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Info Card */}
            {invoices.length === 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Get Started with Invoices</CardTitle>
                        <CardDescription>
                            Create your first invoice to see it here
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground mb-4">
                            In demo mode, you can create one invoice to test the features.
                            Upgrade to a paid plan for unlimited invoices.
                        </p>
                        <Link to="/demo/invoices/new" onClick={handleCreateInvoice}>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                Create Your First Invoice
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};

export default DemoInvoices;

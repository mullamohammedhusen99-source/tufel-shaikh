import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, Save } from "lucide-react";
import { useDemo, InvoiceItem } from "@/contexts/DemoContext";
import { toast } from "sonner";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const DemoInvoiceCreate = () => {
    const navigate = useNavigate();
    const { canCreateInvoice, addInvoice } = useDemo();

    const [invoiceNumber, setInvoiceNumber] = useState(`INV-${Date.now()}`);
    const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
    const [dueDate, setDueDate] = useState("");
    const [customerName, setCustomerName] = useState("");
    const [customerPhone, setCustomerPhone] = useState("");
    const [customerAddress, setCustomerAddress] = useState("");
    const [paymentMode, setPaymentMode] = useState("cash");
    const [items, setItems] = useState<InvoiceItem[]>([
        {
            product_name: "",
            description: "",
            quantity: 1,
            unit_price: 0,
            tax_percent: 0,
            total: 0
        }
    ]);

    const addItem = () => {
        setItems([...items, {
            product_name: "",
            description: "",
            quantity: 1,
            unit_price: 0,
            tax_percent: 0,
            total: 0
        }]);
    };

    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const updateItem = (index: number, field: keyof InvoiceItem, value: any) => {
        const newItems = [...items];
        newItems[index] = { ...newItems[index], [field]: value };

        // Calculate total for this item
        const item = newItems[index];
        const baseAmount = item.quantity * item.unit_price;
        const taxAmount = baseAmount * (item.tax_percent / 100);
        item.total = baseAmount + taxAmount;

        setItems(newItems);
    };

    const calculateTotals = () => {
        const subtotal = items.reduce((sum, item) => {
            return sum + (item.quantity * item.unit_price);
        }, 0);

        const totalTax = items.reduce((sum, item) => {
            const baseAmount = item.quantity * item.unit_price;
            return sum + (baseAmount * (item.tax_percent / 100));
        }, 0);

        const grandTotal = subtotal + totalTax;

        return { subtotal, totalTax, grandTotal };
    };

    const handleSubmit = () => {
        if (!canCreateInvoice()) {
            return;
        }

        // Validation
        if (!customerName.trim()) {
            toast.error("Please enter customer name");
            return;
        }

        if (items.length === 0 || !items[0].product_name) {
            toast.error("Please add at least one item");
            return;
        }

        const { grandTotal } = calculateTotals();

        const newInvoice = {
            id: `INV-${Date.now()}`,
            invoice_number: invoiceNumber,
            invoice_date: invoiceDate,
            customer_name: customerName,
            customer_phone: customerPhone,
            total_amount: grandTotal,
            payment_status: "paid",
            payment_mode: paymentMode,
            items: items
        };

        addInvoice(newInvoice);
        toast.success("Invoice created successfully!");
        navigate("/demo/invoices");
    };

    const { subtotal, totalTax, grandTotal } = calculateTotals();

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Create Invoice</h2>
                    <p className="text-muted-foreground">
                        Fill in the details to create a new invoice
                    </p>
                </div>
                <Button variant="outline" onClick={() => navigate("/demo/invoices")}>
                    Cancel
                </Button>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {/* Invoice Details */}
                <Card>
                    <CardHeader>
                        <CardTitle>Invoice Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="invoiceNumber">Invoice Number</Label>
                            <Input
                                id="invoiceNumber"
                                value={invoiceNumber}
                                onChange={(e) => setInvoiceNumber(e.target.value)}
                                placeholder="INV-001"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="invoiceDate">Invoice Date</Label>
                            <Input
                                id="invoiceDate"
                                type="date"
                                value={invoiceDate}
                                onChange={(e) => setInvoiceDate(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="dueDate">Due Date (Optional)</Label>
                            <Input
                                id="dueDate"
                                type="date"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="paymentMode">Payment Mode</Label>
                            <Select value={paymentMode} onValueChange={setPaymentMode}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="cash">Cash</SelectItem>
                                    <SelectItem value="upi">UPI</SelectItem>
                                    <SelectItem value="card">Card</SelectItem>
                                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>

                {/* Customer Details */}
                <Card>
                    <CardHeader>
                        <CardTitle>Customer Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="customerName">Customer Name *</Label>
                            <Input
                                id="customerName"
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                                placeholder="Enter customer name"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="customerPhone">Phone Number</Label>
                            <Input
                                id="customerPhone"
                                type="tel"
                                value={customerPhone}
                                onChange={(e) => setCustomerPhone(e.target.value)}
                                placeholder="Enter phone number"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="customerAddress">Address</Label>
                            <Input
                                id="customerAddress"
                                value={customerAddress}
                                onChange={(e) => setCustomerAddress(e.target.value)}
                                placeholder="Enter address"
                            />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Invoice Items */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Invoice Items</CardTitle>
                        <Button onClick={addItem} size="sm">
                            <Plus className="h-4 w-4 mr-2" />
                            Add Item
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {items.map((item, index) => (
                            <div key={index} className="grid gap-4 p-4 border rounded-lg">
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label>Product Name *</Label>
                                        <Input
                                            value={item.product_name}
                                            onChange={(e) => updateItem(index, "product_name", e.target.value)}
                                            placeholder="Enter product name"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label>Description</Label>
                                        <Input
                                            value={item.description}
                                            onChange={(e) => updateItem(index, "description", e.target.value)}
                                            placeholder="Enter description"
                                        />
                                    </div>
                                </div>

                                <div className="grid gap-4 md:grid-cols-4">
                                    <div className="space-y-2">
                                        <Label>Quantity</Label>
                                        <Input
                                            type="number"
                                            min="1"
                                            value={item.quantity}
                                            onChange={(e) => updateItem(index, "quantity", parseInt(e.target.value) || 1)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label>Unit Price (₹)</Label>
                                        <Input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={item.unit_price}
                                            onChange={(e) => updateItem(index, "unit_price", parseFloat(e.target.value) || 0)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label>Tax (%)</Label>
                                        <Input
                                            type="number"
                                            min="0"
                                            max="100"
                                            value={item.tax_percent}
                                            onChange={(e) => updateItem(index, "tax_percent", parseFloat(e.target.value) || 0)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label>Total</Label>
                                        <div className="flex items-center gap-2">
                                            <Input
                                                value={`₹${item.total.toFixed(2)}`}
                                                readOnly
                                                className="bg-muted"
                                            />
                                            {items.length > 1 && (
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => removeItem(index)}
                                                >
                                                    <Trash2 className="h-4 w-4 text-destructive" />
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Summary */}
            <Card>
                <CardHeader>
                    <CardTitle>Summary</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Subtotal:</span>
                            <span className="font-medium">₹{subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Total Tax:</span>
                            <span className="font-medium">₹{totalTax.toFixed(2)}</span>
                        </div>
                        <div className="border-t pt-2 flex justify-between">
                            <span className="text-lg font-semibold">Grand Total:</span>
                            <span className="text-lg font-bold">₹{grandTotal.toFixed(2)}</span>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex justify-end gap-4">
                <Button variant="outline" onClick={() => navigate("/demo/invoices")}>
                    Cancel
                </Button>
                <Button onClick={handleSubmit}>
                    <Save className="h-4 w-4 mr-2" />
                    Create Invoice
                </Button>
            </div>
        </div>
    );
};

export default DemoInvoiceCreate;

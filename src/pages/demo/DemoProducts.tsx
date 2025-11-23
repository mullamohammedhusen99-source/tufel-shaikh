import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Package, Plus } from "lucide-react";
import { useDemo } from "@/contexts/DemoContext";
import { toast } from "sonner";

interface Product {
    id: string;
    name: string;
    price: number;
    stock: number;
    category: string;
}

const DemoProducts = () => {
    const { canAddProduct, incrementProducts } = useDemo();
    const [products, setProducts] = useState<Product[]>([]);
    const [showAddDialog, setShowAddDialog] = useState(false);
    const [productName, setProductName] = useState("");
    const [productPrice, setProductPrice] = useState(0);
    const [productStock, setProductStock] = useState(0);
    const [productCategory, setProductCategory] = useState("");

    const handleAddProduct = () => {
        if (!canAddProduct()) {
            return;
        }

        if (!productName || productPrice <= 0 || productStock < 0) {
            toast.error("Please fill all product details correctly");
            return;
        }

        const newProduct: Product = {
            id: `PRD-${Date.now()}`,
            name: productName,
            price: productPrice,
            stock: productStock,
            category: productCategory || "General",
        };

        setProducts([...products, newProduct]);
        incrementProducts();
        setProductName("");
        setProductPrice(0);
        setProductStock(0);
        setProductCategory("");
        setShowAddDialog(false);
        toast.success("Product added successfully!");
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Products</h2>
                    <p className="text-muted-foreground">
                        Manage your inventory (Demo: 1 product limit)
                    </p>
                </div>
                <Button onClick={() => setShowAddDialog(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Product
                </Button>
            </div>

            {/* Products Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {products.length === 0 ? (
                    <Card className="col-span-full">
                        <CardContent className="text-center py-12">
                            <Package className="w-16 h-16 mx-auto mb-4 opacity-20" />
                            <p className="text-muted-foreground">No products yet. Add your first product!</p>
                        </CardContent>
                    </Card>
                ) : (
                    products.map((product) => (
                        <Card key={product.id}>
                            <CardHeader>
                                <CardTitle className="text-lg">{product.name}</CardTitle>
                                <CardDescription>{product.category}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Price:</span>
                                        <span className="font-semibold">₹{product.price.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Stock:</span>
                                        <span className={product.stock > 0 ? "text-green-600" : "text-red-600"}>
                                            {product.stock} units
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">ID:</span>
                                        <span className="text-xs">{product.id}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>

            {/* Add Product Dialog */}
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Product</DialogTitle>
                        <DialogDescription>
                            Add a new product to your demo inventory
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="productName">Product Name</Label>
                            <Input
                                id="productName"
                                value={productName}
                                onChange={(e) => setProductName(e.target.value)}
                                placeholder="Enter product name"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="productPrice">Price (₹)</Label>
                            <Input
                                id="productPrice"
                                type="number"
                                value={productPrice}
                                onChange={(e) => setProductPrice(parseFloat(e.target.value) || 0)}
                                placeholder="0.00"
                                min="0"
                                step="0.01"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="productStock">Stock Quantity</Label>
                            <Input
                                id="productStock"
                                type="number"
                                value={productStock}
                                onChange={(e) => setProductStock(parseInt(e.target.value) || 0)}
                                placeholder="0"
                                min="0"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="productCategory">Category (Optional)</Label>
                            <Input
                                id="productCategory"
                                value={productCategory}
                                onChange={(e) => setProductCategory(e.target.value)}
                                placeholder="e.g., Electronics, Clothing"
                            />
                        </div>

                        <div className="flex gap-4">
                            <Button onClick={handleAddProduct} className="flex-1">
                                Add Product
                            </Button>
                            <Button onClick={() => setShowAddDialog(false)} variant="outline">
                                Cancel
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default DemoProducts;

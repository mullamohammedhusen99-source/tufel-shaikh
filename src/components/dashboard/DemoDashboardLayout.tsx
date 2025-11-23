import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
    LayoutDashboard,
    FileText,
    Package,
    Menu,
    ArrowLeft
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useDemo } from "@/contexts/DemoContext";

interface DemoDashboardLayoutProps {
    children: ReactNode;
}

const navigation = [
    { name: "Dashboard", href: "/demo", icon: LayoutDashboard },
    { name: "Invoices", href: "/demo/invoices", icon: FileText },
    { name: "Products", href: "/demo/products", icon: Package },
];

const DemoDashboardLayout = ({ children }: DemoDashboardLayoutProps) => {
    const location = useLocation();
    const { showSubscriptionPopup, setShowSubscriptionPopup, invoicesCreated, productsAdded } = useDemo();

    const NavItems = () => (
        <>
            {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;
                return (
                    <Link
                        key={item.name}
                        to={item.href}
                        className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${isActive
                                ? "bg-primary text-primary-foreground"
                                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                            }`}
                    >
                        <Icon className="h-5 w-5" />
                        <span>{item.name}</span>
                    </Link>
                );
            })}
        </>
    );

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="sticky top-0 z-40 border-b bg-card">
                <div className="flex h-16 items-center gap-4 px-4 md:px-6">
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" className="md:hidden">
                                <Menu className="h-5 w-5" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="left" className="w-64 p-0">
                            <div className="flex h-16 items-center border-b px-6">
                                <h1 className="text-xl font-bold text-primary">PAVILO Demo</h1>
                            </div>
                            <nav className="flex flex-col gap-1 p-4">
                                <NavItems />
                            </nav>
                        </SheetContent>
                    </Sheet>

                    <div className="flex items-center gap-2">
                        <h1 className="text-xl font-bold text-primary">PAVILO</h1>
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">
                            Demo Mode
                        </span>
                    </div>

                    <div className="ml-auto flex items-center gap-4">
                        <div className="hidden sm:flex items-center gap-4 text-sm text-muted-foreground">
                            <span>Invoices: {invoicesCreated}/1</span>
                            <span>Products: {productsAdded}/1</span>
                        </div>
                        <Link to="/">
                            <Button variant="ghost" size="sm">
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Exit Demo
                            </Button>
                        </Link>
                    </div>
                </div>
            </header>

            <div className="flex">
                {/* Sidebar - Hidden on mobile */}
                <aside className="hidden md:flex md:w-64 flex-col border-r bg-card min-h-[calc(100vh-4rem)]">
                    <nav className="flex flex-col gap-1 p-4">
                        <NavItems />
                    </nav>
                </aside>

                {/* Main Content */}
                <main className="flex-1 p-4 md:p-6 lg:p-8">
                    {/* Demo Banner */}
                    <div className="mb-6 bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-lg p-4">
                        <h3 className="font-semibold mb-1">🎉 Welcome to Pavilo Demo!</h3>
                        <p className="text-sm text-muted-foreground">
                            You can create <strong>1 invoice</strong> and add <strong>1 product</strong> for free.
                            To unlock unlimited features, please register and subscribe.
                        </p>
                    </div>

                    {children}
                </main>
            </div>

            {/* Footer */}
            <footer className="border-t bg-card py-4 px-4 md:px-6">
                <div className="text-center text-sm text-muted-foreground">
                    <p>PAVILO Demo – Try before you subscribe!</p>
                </div>
            </footer>

            {/* Subscription Popup */}
            <Dialog open={showSubscriptionPopup} onOpenChange={setShowSubscriptionPopup}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Upgrade to Continue 🚀</DialogTitle>
                        <DialogDescription>
                            You've reached the demo limit! To create unlimited invoices and products,
                            please register and choose a subscription plan.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="bg-primary/10 p-4 rounded-lg">
                            <h4 className="font-semibold mb-2">With a subscription, you get:</h4>
                            <ul className="space-y-1 text-sm text-muted-foreground">
                                <li>✅ Unlimited invoices</li>
                                <li>✅ Unlimited products</li>
                                <li>✅ Customer management</li>
                                <li>✅ Advanced reports & analytics</li>
                                <li>✅ Data backup and security</li>
                                <li>✅ Multi-device access</li>
                                <li>✅ Priority support</li>
                            </ul>
                        </div>

                        <div className="flex gap-4">
                            <Link to="/auth" className="flex-1">
                                <Button className="w-full bg-gradient-to-r from-primary to-accent">
                                    Start Free Trial
                                </Button>
                            </Link>
                            <Button
                                onClick={() => setShowSubscriptionPopup(false)}
                                variant="outline"
                            >
                                Maybe Later
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default DemoDashboardLayout;

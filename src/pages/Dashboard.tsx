import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import GeneralStoreDashboard from "@/components/dashboard/GeneralStoreDashboard";
import APMCDashboard from "@/components/dashboard/APMCDashboard";
import ShoeClothesRetailDashboard from "@/components/dashboard/ShoeClothesRetailDashboard";
import { toast } from "sonner";
import { Button } from "@/components/ui/button"; // ✅ Shadcn button component
import { useAuth } from "@/contexts/AuthContext";

const Dashboard = () => {
  const { user, businessType } = useAuth();
  const [driveConnected, setDriveConnected] = useState<boolean>(false);
  const navigate = useNavigate();

  // Use effect to fetch drive connection and initialization, but no subscription/license checks
  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }

    const fetchDriveConnection = async () => {
      const { data: drive } = await supabase
        .from("user_drive_tokens")
        .select("is_connected")
        .eq("user_id", user.id)
        .maybeSingle();

      setDriveConnected(!!drive);
    };

    fetchDriveConnection();
  }, [user, navigate]);

  // Connect Google Drive handler
  const handleConnectDrive = async () => {
    if (!user) {
      toast.error("Please log in first.");
      return;
    }

    try {
      console.log("⚡ Connect Drive clicked");

      const isElectron =
        typeof window === "undefined" ||
        !!(window as any).process?.versions?.electron;

      console.log("🔹 Using Electron?", isElectron);

      let startGoogleAuth: (userId: string) => Promise<void>;

      if (isElectron) {
        ({ startGoogleAuth } = await import("@/lib/googleAuth.node"));
      } else {
        ({ startGoogleAuth } = await import("@/lib/googleAuth.web"));
      }

      console.log("✅ googleAuth module imported:", typeof startGoogleAuth);

      await startGoogleAuth(user.id);

      toast.success("✅ Google Drive connected successfully!");
      setDriveConnected(true);
    } catch (err) {
      console.error("Google Drive connect error:", err);
      toast.error("Failed to connect Google Drive.");
    }
  };

  // Loading screen while user is not ready yet
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  // Dynamic dashboard rendering based on businessType
const renderDashboard = () => {
    switch (businessType as string) {
      case "general_store":
        return <GeneralStoreDashboard />;
      case "apmc_vendor":
        return <APMCDashboard />;
      case "shoe_clothes_retail":
        // Redirect to the new module
        navigate("/dashboard/shoe-shop");
        return null;
      default:
        return <GeneralStoreDashboard />; // Default fallback
    }
  };

  // Final layout returning dashboard with optional drive connection banner
  return (
    <DashboardLayout>
      {/* Drive Connection Banner */}
      {!driveConnected && (
        <div className="bg-yellow-100 border border-yellow-300 text-yellow-900 p-4 rounded-xl mb-6 flex items-center justify-between">
          <div>
            <strong>⚠️ Google Drive not connected:</strong> Connect to automatically upload invoices.
          </div>
          <Button
            onClick={handleConnectDrive}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            Connect Drive
          </Button>
        </div>
      )}

      {renderDashboard()}
    </DashboardLayout>
  );
};

export default Dashboard;

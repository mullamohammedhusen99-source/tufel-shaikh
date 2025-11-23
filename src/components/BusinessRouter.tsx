import { useEffect, useRef } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

/**
 * BusinessRouter - Redirects users to their business-specific dashboard
 * based on their business_type from the profiles table
 * Also checks subscriptionActive status to redirect to /subscription if no active subscription
 * 
 * Improved to prevent repeated redirects that cause loops.
 */
const BusinessRouter = () => {
    const { user, businessType, loading, subscriptionActive } = useAuth();
    const navigate = useNavigate();
    const hasRedirected = useRef(false);

    useEffect(() => {
        // Only redirect if we have all the data, user is authenticated, and haven't redirected yet
        if (!loading && user && !hasRedirected.current) {
            if (!subscriptionActive) {
                navigate('/subscription', { replace: true });
                hasRedirected.current = true;
                return;
            }
            if (businessType) {
                switch (businessType) {
                    case 'shoe_shop':
                        navigate('/shoe-shop', { replace: true });
                        hasRedirected.current = true;
                        break;
                    case 'mini_dmart':
                        navigate('/mini-dmart', { replace: true });
                        hasRedirected.current = true;
                        break;
                    case 'anaj_vyapari':
                        navigate('/anaj-vyapari', { replace: true });
                        hasRedirected.current = true;
                        break;
                    default:
                        // If business type is not set, redirect to subscription/onboarding
                        navigate('/subscription', { replace: true });
                        hasRedirected.current = true;
                }
            } else {
                navigate('/subscription', { replace: true });
                hasRedirected.current = true;
            }
        }
    }, [loading, user, businessType, subscriptionActive, navigate]);

    // Show loading state while fetching profile or subscription
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 text-lg">Loading your dashboard...</p>
                </div>
            </div>
        );
    }

    // If no user, redirect to auth
    if (!user) {
        return <Navigate to="/auth" replace />;
    }

    // Keep showing loading while navigation happens
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
            <div className="text-center">
                <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600 text-lg">Redirecting to your dashboard...</p>
            </div>
        </div>
    );
};

export default BusinessRouter;

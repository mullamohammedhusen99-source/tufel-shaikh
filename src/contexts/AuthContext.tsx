import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { User } from '@supabase/supabase-js';

// Business type enum matching the database
export type BusinessType = 'shoe_shop' | 'mini_dmart' | 'anaj_vyapari' | null;

// User profile from the database
export interface UserProfile {
    id: string;
    business_type: BusinessType;
    business_name?: string;
    phone?: string;
    email?: string;
    preferred_language?: string;
    created_at?: string;
    updated_at?: string;
}

// License / subscription type from licenses table
export interface UserLicense {
    id: string;
    user_id: string;
    status: 'active' | 'inactive' | 'expired';
    expires_at: string;
}

type AuthContextType = {
    user: User | null;
    profile: UserProfile | null;
    license: UserLicense | null;
    subscriptionActive: boolean;
    businessType: BusinessType;
    loading: boolean;
    error: string | null;
    refreshProfile: () => Promise<void>;
    refreshLicense: () => Promise<void>;
    signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [license, setLicense] = useState<UserLicense | null>(null);
    const [subscriptionActive, setSubscriptionActive] = useState(false);
    const [businessType, setBusinessType] = useState<BusinessType>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchProfile = useCallback(async (userId: string) => {
        try {
            const { data, error: profileError } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            if (profileError) {
                console.error('Error fetching profile:', profileError);
                setError(profileError.message);
                return null;
            }
            return data as UserProfile;
        } catch (err) {
            console.error('Unexpected error fetching profile:', err);
            setError('Failed to fetch user profile');
            return null;
        }
    }, []);

    const fetchLicense = useCallback(async (userId: string) => {
        try {
            // Check cache first (valid for 5 minutes)
            const cacheKey = `license_${userId}`;
            const cached = sessionStorage.getItem(cacheKey);
            if (cached) {
                const { data: cachedData, timestamp } = JSON.parse(cached);
                const age = Date.now() - timestamp;
                if (age < 5 * 60 * 1000) { // 5 minutes
                    if (cachedData) {
                        setSubscriptionActive(true);
                        return cachedData as UserLicense;
                    } else {
                        setSubscriptionActive(false);
                        setLicense(null);
                        return null;
                    }
                }
            }

            const { data, error: licenseError } = await supabase
                .from('licenses')
                .select('*')
                .eq('user_id', userId)
                .eq('status', 'active')
                .gte('expires_at', new Date().toISOString())
                .maybeSingle();

            if (licenseError) {
                console.error('Error fetching license:', licenseError);
                setError(licenseError.message);
                setSubscriptionActive(false);
                setLicense(null);
                // Cache the null result
                sessionStorage.setItem(cacheKey, JSON.stringify({ data: null, timestamp: Date.now() }));
                return null;
            }

            // Cache the result
            sessionStorage.setItem(cacheKey, JSON.stringify({ data, timestamp: Date.now() }));

            if (data) {
                setSubscriptionActive(true);
                return data as UserLicense;
            } else {
                setSubscriptionActive(false);
                setLicense(null);
                return null;
            }
        } catch (err) {
            console.error('Unexpected error fetching license:', err);
            setError('Failed to fetch user license');
            setSubscriptionActive(false);
            setLicense(null);
            return null;
        }
    }, []);

    const refreshProfile = useCallback(async () => {
        if (!user) return;
        const profileData = await fetchProfile(user.id);
        if (profileData) {
            setProfile(profileData);
            setBusinessType(profileData.business_type);
            setError(null);
        }
    }, [user, fetchProfile]);

    const refreshLicense = useCallback(async () => {
        if (!user) return;
        // Clear cache when manually refreshing
        sessionStorage.removeItem(`license_${user.id}`);
        const licenseData = await fetchLicense(user.id);
        if (licenseData) {
            setLicense(licenseData);
            setError(null);
        }
    }, [user, fetchLicense]);

    useEffect(() => {
        let isMounted = true;

        const initializeAuth = async () => {
            try {
                setLoading(true);
                const { data: { session } } = await supabase.auth.getSession();

                if (session?.user && isMounted) {
                    setUser(session.user);
                    const [profileData, licenseData] = await Promise.all([
                        fetchProfile(session.user.id),
                        fetchLicense(session.user.id),
                    ]);
                    if (profileData) {
                        setProfile(profileData);
                        setBusinessType(profileData.business_type);
                    }
                    if (licenseData) {
                        setLicense(licenseData);
                        setSubscriptionActive(true);
                    } else {
                        setSubscriptionActive(false);
                    }
                }
            } catch (err) {
                console.error('Error initializing auth:', err);
                setError('Failed to initialize authentication');
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        initializeAuth();

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                if (!isMounted) return;
                console.log('Auth state changed:', event);

                if (session?.user) {
                    setUser(session.user);
                    const [profileData, licenseData] = await Promise.all([
                        fetchProfile(session.user.id),
                        fetchLicense(session.user.id),
                    ]);
                    if (profileData) {
                        setProfile(profileData);
                        setBusinessType(profileData.business_type);
                    }
                    if (licenseData) {
                        setLicense(licenseData);
                        setSubscriptionActive(true);
                    } else {
                        setSubscriptionActive(false);
                    }
                } else {
                    setUser(null);
                    setProfile(null);
                    setLicense(null);
                    setBusinessType(null);
                    setSubscriptionActive(false);
                    // Clear all caches on logout
                    sessionStorage.clear();
                }

                setLoading(false);
            }
        );

        return () => {
            isMounted = false;
            subscription.unsubscribe();
        };
    }, [fetchProfile, fetchLicense]);

    const signOut = async () => {
        try {
            await supabase.auth.signOut();
            setUser(null);
            setProfile(null);
            setLicense(null);
            setBusinessType(null);
            setSubscriptionActive(false);
            setError(null);
            // Clear all caches
            sessionStorage.clear();
        } catch (err) {
            console.error('Error signing out:', err);
            setError('Failed to sign out');
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                profile,
                license,
                subscriptionActive,
                businessType,
                loading,
                error,
                refreshProfile,
                refreshLicense,
                signOut,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

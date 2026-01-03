import { createBrowserClient } from '@supabase/ssr'

export const createClient = () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) {
        console.warn('Supabase credentials missing. Admin features will be disabled.');
        // Return a dummy client that will fail gracefully or handled by components
        return {} as any;
    }

    return createBrowserClient(url, key);
}

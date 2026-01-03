'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const supabase = createClient();
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            setError(error.message);
            setLoading(false);
        } else {
            router.push('/admin');
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen px-8 py-20 bg-[#fafaf9]">
            <div className="w-full max-w-sm text-center">
                <div className="inline-block px-4 py-1.5 bg-stone-100 rounded-full text-[10px] uppercase tracking-[0.2em] font-bold text-stone-500 mb-8 border border-stone-200/50">
                    Admin Portal
                </div>
                <h1 className="text-4xl font-serif font-black text-stone-900 mb-4 tracking-tight">Login</h1>
                <p className="text-stone-400 font-light text-sm mb-12 tracking-wide leading-relaxed">
                    Manage your menu with elegance.
                </p>

                <form onSubmit={handleLogin} className="space-y-4 text-left">
                    <div>
                        <label className="text-[10px] font-bold text-stone-300 uppercase tracking-[0.2em] mb-2 block px-1">
                            Email Address
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full p-4 bg-white border border-stone-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-accent-gold/20 focus:border-accent-gold transition-all"
                            placeholder="e.g., owner@restaurant.com"
                        />
                    </div>
                    <div>
                        <label className="text-[10px] font-bold text-stone-300 uppercase tracking-[0.2em] mb-2 block px-1">
                            Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full p-4 bg-white border border-stone-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-accent-gold/20 focus:border-accent-gold transition-all"
                            placeholder="••••••••"
                        />
                    </div>

                    {error && (
                        <div className="text-xs text-red-500 px-1 mt-2">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full p-4 bg-stone-900 text-white rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-stone-800 transition-all disabled:opacity-50 mt-4 shadow-xl shadow-stone-200/50"
                    >
                        {loading ? 'Authenticating...' : 'Sign In'}
                    </button>
                </form>
            </div>
        </div>
    );
}

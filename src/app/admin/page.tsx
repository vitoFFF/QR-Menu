'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminDashboard() {
    const [user, setUser] = useState<any>(null);
    const [restaurant, setRestaurant] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isRegistering, setIsRegistering] = useState(false);

    // Registration form state
    const [regName, setRegName] = useState('');
    const [regSlug, setRegSlug] = useState('');
    const [regError, setRegError] = useState('');

    const supabase = createClient();
    const router = useRouter();

    const checkState = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            router.push('/admin/login');
            return;
        }
        setUser(user);

        // Check for restaurant
        const { data: restData } = await supabase
            .from('restaurants')
            .select('*')
            .eq('owner_id', user.id)
            .single();

        if (restData) {
            setRestaurant(restData);
        }
        setLoading(false);
    };

    useEffect(() => {
        checkState();
    }, [supabase, router]);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setRegError('');

        if (!regName.trim() || !regSlug.trim()) {
            setRegError('Name and Slug are required');
            return;
        }

        const { data, error } = await supabase
            .from('restaurants')
            .insert({
                name: regName,
                slug: regSlug.toLowerCase().replace(/\s+/g, '-'),
                owner_id: user.id
            })
            .select()
            .single();

        if (error) {
            setRegError(error.message);
        } else {
            setRestaurant(data);
        }
    };

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push('/admin/login');
    };

    if (loading) return (
        <div className="min-h-screen bg-[#fafaf9] flex items-center justify-center">
            <div className="animate-pulse text-stone-400 font-serif italic">Loading...</div>
        </div>
    );

    // If NO restaurant exists, show registration form
    if (!restaurant) {
        return (
            <div className="min-h-screen bg-[#fafaf9] flex flex-col items-center justify-center px-6">
                <div className="w-full max-w-sm">
                    <div className="text-center mb-12">
                        <div className="inline-block px-4 py-1.5 bg-stone-100 rounded-full text-[10px] uppercase tracking-[0.2em] font-bold text-stone-500 mb-6 border border-stone-200/50">
                            Welcome
                        </div>
                        <h2 className="text-3xl font-serif font-black text-stone-900 mb-3 tracking-tight">Register Restaurant</h2>
                        <p className="text-stone-400 text-sm font-light leading-relaxed">
                            Let's set up your digital presence.
                        </p>
                    </div>

                    <form onSubmit={handleRegister} className="space-y-4">
                        <div className="bg-white p-8 rounded-[2rem] border border-stone-100 shadow-xl shadow-stone-200/50 space-y-4">
                            <div>
                                <label className="text-[10px] font-bold text-stone-300 uppercase tracking-[0.2em] mb-2 block px-1">Restaurant Name</label>
                                <input
                                    type="text"
                                    value={regName}
                                    onChange={e => {
                                        setRegName(e.target.value);
                                        // Auto-generate slug if it's still empty or being modified
                                        if (!regSlug) setRegSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'));
                                    }}
                                    className="w-full p-4 bg-stone-50 border border-stone-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-accent-gold/20"
                                    placeholder="e.g., Gourmet Bistro"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-stone-300 uppercase tracking-[0.2em] mb-2 block px-1">URL Slug</label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={regSlug}
                                        onChange={e => setRegSlug(e.target.value)}
                                        className="w-full p-4 bg-stone-50 border border-stone-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-accent-gold/20 pl-16 font-mono text-xs"
                                        placeholder="gourmet-bistro"
                                    />
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-300 font-mono text-xs">/</div>
                                </div>
                                <p className="text-[9px] text-stone-300 mt-2 px-1">Your menu will be at: yoursite.com/{regSlug || 'slug'}</p>
                            </div>

                            {regError && <p className="text-xs text-red-500 px-1">{regError}</p>}
                        </div>

                        <button
                            type="submit"
                            className="w-full p-5 bg-stone-900 text-white rounded-[2rem] text-xs font-bold uppercase tracking-widest shadow-xl shadow-stone-300 active:scale-[0.98] transition-all mt-4"
                        >
                            Complete Registration
                        </button>
                    </form>

                    <button
                        onClick={handleSignOut}
                        className="w-full mt-8 text-[10px] font-bold text-stone-400 uppercase tracking-widest hover:text-stone-900 transition-colors"
                    >
                        Sign Out
                    </button>
                </div>
            </div>
        );
    }

    // REGULAR DASHBOARD VIEW
    return (
        <div className="min-h-screen bg-[#fafaf9] flex flex-col">
            <header className="bg-white border-b border-stone-100 px-6 py-6 sticky top-0 z-50">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-serif font-black text-stone-900 tracking-tight">{restaurant.name}</h1>
                        <p className="text-[10px] text-stone-400 uppercase tracking-widest font-bold mt-1">
                            Management Portal
                        </p>
                    </div>
                    <button
                        onClick={handleSignOut}
                        className="text-[10px] font-bold text-stone-500 uppercase tracking-widest hover:text-stone-900 transition-colors"
                    >
                        Sign Out
                    </button>
                </div>
            </header>

            <main className="flex-1 p-6">
                <div className="grid gap-6">
                    <div className="bg-white p-8 rounded-[2rem] border border-stone-100 shadow-xl shadow-stone-200/50">
                        <h2 className="text-xl font-serif font-bold text-stone-900 mb-6">Menu Overview</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <Link href="/admin/categories" className="flex flex-col items-center justify-center p-6 bg-stone-50 rounded-2xl border border-stone-100 transition-all hover:bg-stone-100 group">
                                <span className="text-2xl mb-2">📁</span>
                                <span className="text-[10px] uppercase tracking-widest font-black text-stone-500 group-hover:text-stone-900">Categories</span>
                            </Link>
                            <Link href="/admin/items" className="flex flex-col items-center justify-center p-6 bg-stone-50 rounded-2xl border border-stone-100 transition-all hover:bg-stone-100 group">
                                <span className="text-2xl mb-2">🍽️</span>
                                <span className="text-[10px] uppercase tracking-widest font-black text-stone-500 group-hover:text-stone-900">Menu Items</span>
                            </Link>
                        </div>
                    </div>

                    <div className="bg-stone-900 p-8 rounded-[2rem] text-white">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="text-xl font-serif font-bold text-white">Live Status</h2>
                                <p className="text-[10px] opacity-40 uppercase tracking-widest mt-1">Your menu is live</p>
                            </div>
                            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-400/50"></div>
                        </div>
                        <Link
                            href={`/${restaurant.slug}`}
                            target="_blank"
                            className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent-gold hover:text-white transition-colors"
                        >
                            Preview Public Menu
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
}

'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function CategoriesPage() {
    const [categories, setCategories] = useState<any[]>([]);
    const [restaurant, setRestaurant] = useState<any>(null);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const supabase = createClient();
    const router = useRouter();

    const fetchCategories = useCallback(async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return router.push('/admin/login');

        // Get restaurant first
        const { data: restData } = await supabase
            .from('restaurants')
            .select('id')
            .eq('owner_id', user.id)
            .single();

        if (restData) {
            setRestaurant(restData);
            const { data: cats } = await supabase
                .from('categories')
                .select('*')
                .eq('restaurant_id', restData.id)
                .order('order', { ascending: true });

            setCategories(cats || []);
        }
        setLoading(false);
    }, [supabase, router]);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    const handleAddCategory = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newCategoryName.trim()) return;

        const { error } = await supabase
            .from('categories')
            .insert({
                name: newCategoryName,
                restaurant_id: restaurant.id,
                order: categories.length
            });

        if (!error) {
            setNewCategoryName('');
            setIsAdding(false);
            fetchCategories();
        }
    };

    const handleDeleteCategory = async (id: string) => {
        if (!confirm('Are you sure? This will delete all items in this category.')) return;
        const { error } = await supabase.from('categories').delete().eq('id', id);
        if (!error) fetchCategories();
    };

    if (loading) return (
        <div className="min-h-screen bg-[#fafaf9] flex items-center justify-center">
            <div className="animate-pulse text-stone-400 font-serif italic">Loading...</div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#fafaf9] flex flex-col">
            <header className="bg-white border-b border-stone-100 px-6 py-4 sticky top-0 z-50 flex items-center gap-4">
                <button onClick={() => router.push('/admin')} className="text-stone-400 hover:text-stone-900 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                </button>
                <h1 className="text-lg font-serif font-black text-stone-900 tracking-tight">Categories</h1>
            </header>

            <main className="flex-1 p-6 max-w-md mx-auto w-full">
                <div className="space-y-4">
                    {categories.map((cat) => (
                        <div key={cat.id} className="bg-white p-5 rounded-2xl border border-stone-100 shadow-sm flex items-center justify-between group overflow-hidden relative">
                            <div className="absolute top-0 left-0 w-1 h-full bg-accent-gold/20"></div>
                            <span className="font-serif font-bold text-stone-900">{cat.name}</span>
                            <button
                                onClick={() => handleDeleteCategory(cat.id)}
                                className="text-stone-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </button>
                        </div>
                    ))}

                    {isAdding ? (
                        <form onSubmit={handleAddCategory} className="bg-white p-6 rounded-2xl border-2 border-accent-gold/20 shadow-xl">
                            <input
                                autoFocus
                                type="text"
                                value={newCategoryName}
                                onChange={(e) => setNewCategoryName(e.target.value)}
                                placeholder="Category Name (e.g., Mains)"
                                className="w-full p-4 bg-stone-50 border border-stone-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-gold/20 mb-4 font-serif"
                            />
                            <div className="flex gap-2">
                                <button type="submit" className="flex-1 p-3 bg-stone-900 text-white rounded-xl text-[10px] uppercase tracking-widest font-bold">Save</button>
                                <button type="button" onClick={() => setIsAdding(false)} className="flex-1 p-3 bg-stone-100 text-stone-500 rounded-xl text-[10px] uppercase tracking-widest font-bold">Cancel</button>
                            </div>
                        </form>
                    ) : (
                        <button
                            onClick={() => setIsAdding(true)}
                            className="w-full p-6 border-2 border-dashed border-stone-200 rounded-2xl text-stone-300 hover:border-accent-gold/50 hover:text-accent-gold transition-all group flex flex-col items-center gap-2"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            <span className="text-[10px] uppercase tracking-widest font-bold">Add New Category</span>
                        </button>
                    )}
                </div>
            </main>
        </div>
    );
}

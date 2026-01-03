'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function ItemsPage() {
    const [items, setItems] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [restaurant, setRestaurant] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [uploading, setUploading] = useState(false);

    // New item state
    const [newItem, setNewItem] = useState({
        name: '',
        description: '',
        price: '',
        category_id: '',
        image_url: '',
        available: true
    });

    const supabase = createClient();
    const router = useRouter();

    const fetchData = useCallback(async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return router.push('/admin/login');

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

            const { data: menuItems } = await supabase
                .from('menu_items')
                .select('*, categories(*)')
                .order('created_at', { ascending: false });

            // Filter items by restaurant (could be done in query if relations are right)
            const filteredItems = menuItems?.filter((item: any) => item.categories.restaurant_id === restData.id) || [];
            setItems(filteredItems);

            if (cats && cats.length > 0) {
                setNewItem(prev => ({ ...prev, category_id: cats[0].id }));
            }
        }
        setLoading(false);
    }, [supabase, router]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        setUploading(true);
        const file = e.target.files[0];
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `menu-items/${fileName}`;

        const { error: uploadError } = await supabase.storage
            .from('images')
            .upload(filePath, file);

        if (uploadError) {
            alert('Error uploading image!');
            setUploading(false);
            return;
        }

        const { data: { publicUrl } } = supabase.storage
            .from('images')
            .getPublicUrl(filePath);

        setNewItem(prev => ({ ...prev, image_url: publicUrl }));
        setUploading(false);
    };

    const handleAddItem = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newItem.name || !newItem.price || !newItem.category_id) return;

        const { error } = await supabase
            .from('menu_items')
            .insert({
                ...newItem,
                price: parseFloat(newItem.price)
            });

        if (!error) {
            setNewItem({
                name: '',
                description: '',
                price: '',
                category_id: categories[0]?.id || '',
                image_url: '',
                available: true
            });
            setIsAdding(false);
            fetchData();
        }
    };

    const toggleAvailability = async (id: string, current: boolean) => {
        await supabase.from('menu_items').update({ available: !current }).eq('id', id);
        fetchData();
    };

    const handleDeleteItem = async (id: string) => {
        if (!confirm('Are you sure?')) return;
        await supabase.from('menu_items').delete().eq('id', id);
        fetchData();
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
                <h1 className="text-lg font-serif font-black text-stone-900 tracking-tight">Menu Items</h1>
            </header>

            <main className="flex-1 p-6 max-w-md mx-auto w-full">
                {isAdding ? (
                    <form onSubmit={handleAddItem} className="bg-white p-8 rounded-[2rem] border border-stone-100 shadow-2xl space-y-4 mb-8">
                        <h2 className="text-xl font-serif font-bold text-stone-900 mb-6">Create New Item</h2>

                        <div>
                            <label className="text-[10px] font-bold text-stone-300 uppercase tracking-widest mb-1.5 block">Item Name</label>
                            <input
                                type="text"
                                value={newItem.name}
                                onChange={e => setNewItem(prev => ({ ...prev, name: e.target.value }))}
                                className="w-full p-4 bg-stone-50 border border-stone-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-accent-gold/20"
                                placeholder="Khachapuri..."
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-[10px] font-bold text-stone-300 uppercase tracking-widest mb-1.5 block">Price</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={newItem.price}
                                    onChange={e => setNewItem(prev => ({ ...prev, price: e.target.value }))}
                                    className="w-full p-4 bg-stone-50 border border-stone-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-accent-gold/20"
                                    placeholder="12.50"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-stone-300 uppercase tracking-widest mb-1.5 block">Category</label>
                                <select
                                    value={newItem.category_id}
                                    onChange={e => setNewItem(prev => ({ ...prev, category_id: e.target.value }))}
                                    className="w-full p-4 bg-stone-50 border border-stone-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-accent-gold/20 appearance-none font-medium text-stone-900"
                                >
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="text-[10px] font-bold text-stone-300 uppercase tracking-widest mb-1.5 block">Description</label>
                            <textarea
                                value={newItem.description}
                                onChange={e => setNewItem(prev => ({ ...prev, description: e.target.value }))}
                                className="w-full p-4 bg-stone-50 border border-stone-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-accent-gold/20 h-24"
                                placeholder="Delicious cheese bread..."
                            />
                        </div>

                        <div>
                            <label className="text-[10px] font-bold text-stone-300 uppercase tracking-widest mb-1.5 block">Image</label>
                            <div className="flex items-center gap-4">
                                {newItem.image_url ? (
                                    <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-stone-100">
                                        <img src={newItem.image_url} className="object-cover w-full h-full" alt="Preview" />
                                        <button
                                            type="button"
                                            onClick={() => setNewItem(prev => ({ ...prev, image_url: '' }))}
                                            className="absolute inset-0 bg-black/40 flex items-center justify-center text-white opacity-0 hover:opacity-100 transition-opacity"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex-1">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                            className="hidden"
                                            id="image-upload"
                                        />
                                        <label
                                            htmlFor="image-upload"
                                            className="w-full p-4 border-2 border-dashed border-stone-100 rounded-2xl text-[10px] uppercase font-bold text-stone-400 hover:border-accent-gold/20 transition-colors cursor-pointer flex items-center justify-center"
                                        >
                                            {uploading ? 'Uploading...' : 'Click to Upload Image'}
                                        </label>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex gap-2 pt-4">
                            <button type="submit" className="flex-1 p-4 bg-stone-900 text-white rounded-2xl text-xs uppercase tracking-widest font-bold shadow-xl shadow-stone-200">Create Item</button>
                            <button type="button" onClick={() => setIsAdding(false)} className="px-6 bg-stone-50 text-stone-500 rounded-2xl text-xs uppercase tracking-widest font-bold border border-stone-100">Cancel</button>
                        </div>
                    </form>
                ) : (
                    <button
                        onClick={() => setIsAdding(true)}
                        className="w-full p-6 bg-stone-900 text-white rounded-[2rem] text-xs uppercase tracking-widest font-bold shadow-xl shadow-stone-300 mb-8 hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                        + Add New Item
                    </button>
                )}

                <div className="space-y-4 pb-20">
                    {items.map((item) => (
                        <div key={item.id} className="bg-white p-5 rounded-2xl border border-stone-100 shadow-sm flex gap-4 relative overflow-hidden group">
                            {item.image_url && (
                                <div className="relative w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border border-stone-50">
                                    <img src={item.image_url} alt={item.name} className="object-cover w-full h-full" />
                                </div>
                            )}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h3 className="font-serif font-bold text-stone-900">{item.name}</h3>
                                        <p className="text-[10px] text-stone-400 uppercase tracking-widest font-bold">{item.categories.name}</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => toggleAvailability(item.id, item.available)}
                                            className={`text-[9px] uppercase tracking-widest px-2.5 py-1 rounded-full font-black border transition-colors ${item.available
                                                ? 'bg-green-50 text-green-600 border-green-100'
                                                : 'bg-red-50 text-red-600 border-red-100'
                                                }`}
                                        >
                                            {item.available ? 'In Stock' : 'Out of Stock'}
                                        </button>
                                        <button
                                            onClick={() => handleDeleteItem(item.id)}
                                            className="text-stone-200 hover:text-red-400 transition-colors"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
}

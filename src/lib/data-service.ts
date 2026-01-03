import { Restaurant } from './types';
import restaurantsData from '../data/restaurants.json';
import { createClient } from './supabase';

const useMockData = !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function getRestaurantBySlug(slug: string): Promise<Restaurant | undefined> {
    const fallbackToMock = () => (restaurantsData as Restaurant[]).find(r => r.slug === slug);

    if (useMockData) {
        return fallbackToMock();
    }

    const supabase = createClient();

    try {
        // Fetch restaurant details
        const { data: restaurant, error } = await supabase
            .from('restaurants')
            .select(`
                *,
                categories (
                    *,
                    menu_items (*)
                )
            `)
            .eq('slug', slug)
            .single();

        if (error) {
            // PGRST205: Table not found, PGRST116: No rows found
            if (error.code === 'PGRST205' || error.code === 'PGRST116') {
                console.warn(`Supabase data not found for "${slug}" (Code: ${error.code}). Falling back to mock data.`);
                return fallbackToMock();
            }
            console.error('Supabase error:', error);
            return fallbackToMock();
        }

        if (!restaurant) return fallbackToMock();

        // Map Supabase data to our Restaurant type
        return {
            id: restaurant.id,
            name: restaurant.name,
            slug: restaurant.slug,
            logo: restaurant.logo_url,
            currency: '₾',
            categories: (restaurant.categories || [])
                .sort((a: any, b: any) => a.order - b.order)
                .map((cat: any) => ({
                    id: cat.id,
                    name: cat.name,
                    items: (cat.menu_items || [])
                        .sort((a: any, b: any) => a.order - b.order)
                        .map((item: any) => ({
                            id: item.id,
                            name: item.name,
                            description: item.description,
                            price: item.price,
                            image: item.image_url,
                            available: item.available
                        }))
                }))
        } as Restaurant;
    } catch (err) {
        console.error('Unexpected error fetching from Supabase:', err);
        return fallbackToMock();
    }
}

export async function getAllSlugs(): Promise<string[]> {
    const fallbackToMock = () => (restaurantsData as Restaurant[]).map(r => r.slug);

    if (useMockData) {
        return fallbackToMock();
    }

    const supabase = createClient();
    try {
        const { data, error } = await supabase.from('restaurants').select('slug');

        if (error) {
            if (error.code === 'PGRST205') {
                console.warn('Supabase tables not found. Falling back to mock slugs.');
                return fallbackToMock();
            }
            console.error('Error fetching slugs:', error);
            return fallbackToMock();
        }

        if (!data || data.length === 0) return fallbackToMock();

        return data.map((r: { slug: string }) => r.slug);
    } catch (err) {
        return fallbackToMock();
    }
}

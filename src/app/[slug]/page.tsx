import { notFound } from 'next/navigation';
import { getRestaurantBySlug, getAllSlugs } from '@/lib/data-service';
import RestaurantHeader from '@/components/RestaurantHeader';
import CategoryNav from '@/components/CategoryNav';
import MenuSection from '@/components/MenuSection';

interface PageProps {
    params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
    const slugs = await getAllSlugs();
    return slugs.map((slug) => ({ slug }));
}

export default async function RestaurantPage({ params }: PageProps) {
    const { slug } = await params;
    const restaurant = await getRestaurantBySlug(slug);

    if (!restaurant) {
        notFound();
    }

    const categoryHeadings = restaurant.categories.map((c) => ({
        id: c.id,
        name: c.name,
    }));

    return (
        <div className="flex flex-col pb-12">
            <RestaurantHeader name={restaurant.name} logo={restaurant.logo} />

            <CategoryNav categories={categoryHeadings} />

            <div className="flex flex-col">
                {restaurant.categories.map((category) => (
                    <MenuSection
                        key={category.id}
                        category={category}
                        currency={restaurant.currency}
                    />
                ))}
            </div>

            <footer className="mt-20 px-6 py-12 border-t border-stone-100 text-center bg-stone-50/50">
                <div className="font-serif italic text-stone-400 text-sm mb-4">
                    Bon Appétit
                </div>
                <p className="text-[10px] text-stone-300 uppercase tracking-[0.2em] font-medium">
                    © {new Date().getFullYear()} {restaurant.name}
                </p>
                <p className="text-[9px] text-stone-300 mt-2 uppercase tracking-[0.3em]">
                    Elegance by QR Menu
                </p>
            </footer>
        </div>
    );
}

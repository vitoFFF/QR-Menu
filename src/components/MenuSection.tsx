import { Category } from '@/lib/types';
import MenuItemCard from './MenuItemCard';

interface MenuSectionProps {
    category: Category;
    currency: string;
}

export default function MenuSection({ category, currency }: MenuSectionProps) {
    return (
        <section id={category.id} className="pt-8 scroll-mt-[135px]">
            <div className="px-6 py-4 flex items-center gap-4">
                <h2 className="text-xl font-serif font-black text-stone-900 tracking-tight">
                    {category.name}
                </h2>
                <div className="h-px flex-1 bg-stone-100"></div>
            </div>
            <div className="flex flex-col">
                {category.items.map((item) => (
                    <MenuItemCard key={item.id} item={item} currency={currency} />
                ))}
            </div>
        </section>
    );
}

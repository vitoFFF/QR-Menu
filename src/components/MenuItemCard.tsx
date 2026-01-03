import Image from 'next/image';
import { MenuItem } from '@/lib/types';

interface MenuItemCardProps {
    item: MenuItem;
    currency: string;
}

export default function MenuItemCard({ item, currency }: MenuItemCardProps) {
    return (
        <div className={`relative flex gap-5 p-6 border-b border-stone-100 bg-white transition-all duration-300 hover:bg-stone-50 group ${!item.available ? 'opacity-50 grayscale' : ''}`}>
            <div className="flex-1 min-w-0 flex flex-col justify-center">
                <h3 className="text-lg font-serif font-bold text-stone-900 mb-1.5 group-hover:text-stone-800 transition-colors">
                    {item.name}
                </h3>
                {item.description && (
                    <p className="text-xs text-stone-500 font-light line-clamp-2 mb-3 leading-relaxed tracking-wide">
                        {item.description}
                    </p>
                )}
                <div className="mt-auto flex items-center gap-2">
                    <span className="text-sm font-semibold text-accent-gold">
                        {currency}{item.price.toFixed(2)}
                    </span>
                    <div className="h-px flex-1 bg-stone-100 opacity-50"></div>
                </div>
            </div>

            {item.image && (
                <div className="relative w-28 h-28 rounded-2xl overflow-hidden flex-shrink-0 bg-stone-100 shadow-md shadow-stone-200/50 border border-white group-hover:scale-[1.02] transition-transform duration-500">
                    <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                        sizes="112px"
                        loading="lazy"
                    />
                </div>
            )}
            {!item.available && (
                <div className="absolute top-4 right-6 bg-stone-900 text-white text-[9px] uppercase tracking-widest px-2.5 py-1 rounded-full font-bold">
                    Sold Out
                </div>
            )}
        </div>
    );
}

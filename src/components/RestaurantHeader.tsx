import Image from 'next/image';

interface HeaderProps {
    name: string;
    logo?: string;
}

export default function RestaurantHeader({ name, logo }: HeaderProps) {
    return (
        <header className="sticky top-0 z-50 w-full bg-white/60 backdrop-blur-xl border-b border-stone-100/50 px-6 py-4 flex items-center gap-4">
            {logo && (
                <div className="relative w-11 h-11 rounded-full overflow-hidden flex-shrink-0 border-2 border-stone-50 shadow-sm">
                    <Image
                        src={logo}
                        alt={name}
                        fill
                        className="object-cover"
                        sizes="44px"
                    />
                </div>
            )}
            <div className="flex flex-col">
                <h1 className="text-2xl font-serif font-black text-stone-900 tracking-tight leading-none mb-1">
                    {name}
                </h1>
                <div className="h-0.5 w-8 bg-accent-gold rounded-full opacity-60"></div>
            </div>
            <div className="ml-auto">
                {/* PWA: An 'Install App' or 'Offline Mode' indicator can be added here */}
            </div>
        </header>
    );
}

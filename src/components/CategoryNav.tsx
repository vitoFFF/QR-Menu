'use client';

import { useEffect, useState } from 'react';

interface CategoryNavProps {
    categories: { id: string; name: string }[];
}

export default function CategoryNav({ categories }: CategoryNavProps) {
    const [activeCategory, setActiveCategory] = useState(categories[0]?.id);

    const scrollToCategory = (id: string) => {
        const element = document.getElementById(id);
        if (element) {
            const offset = 120; // Account for sticky header and nav
            const bodyRect = document.body.getBoundingClientRect().top;
            const elementRect = element.getBoundingClientRect().top;
            const elementPosition = elementRect - bodyRect;
            const offsetPosition = elementPosition - offset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth',
            });
            setActiveCategory(id);
        }
    };

    // Simple scroll spy logic
    useEffect(() => {
        const handleScroll = () => {
            const scrollPosition = window.scrollY + 150;

            for (const category of categories) {
                const element = document.getElementById(category.id);
                if (element) {
                    const top = element.offsetTop;
                    const height = element.offsetHeight;

                    if (scrollPosition >= top && scrollPosition < top + height) {
                        setActiveCategory(category.id);
                        break;
                    }
                }
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [categories]);

    return (
        <nav className="sticky top-[77px] z-40 w-full bg-white border-b border-stone-50 overflow-x-auto no-scrollbar py-3 px-6 shadow-sm shadow-stone-100/20">
            <div className="flex gap-3 whitespace-nowrap min-w-max">
                {categories.map((category) => (
                    <button
                        key={category.id}
                        onClick={() => scrollToCategory(category.id)}
                        className={`px-6 py-2 rounded-full text-xs uppercase tracking-widest font-semibold transition-all duration-300 ${activeCategory === category.id
                                ? 'bg-stone-900 text-white shadow-lg shadow-stone-200'
                                : 'bg-stone-50 text-stone-500 hover:bg-stone-100'
                            }`}
                    >
                        {category.name}
                    </button>
                ))}
            </div>
            <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
        </nav>
    );
}

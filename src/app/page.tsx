import Link from 'next/link';
import { getAllSlugs } from '@/lib/data-service';

export default async function Home() {
  const slugs = await getAllSlugs();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-8 py-20 bg-[#fafaf9]">
      <div className="w-full max-w-sm text-center">
        <div className="inline-block px-4 py-1.5 bg-stone-100 rounded-full text-[10px] uppercase tracking-[0.2em] font-bold text-stone-500 mb-8 border border-stone-200/50">
          The Experience
        </div>
        <h1 className="text-5xl font-serif font-black text-stone-900 mb-4 tracking-tight">QR Menu</h1>
        <p className="text-stone-400 font-light text-sm mb-12 tracking-wide leading-relaxed">
          Elegantly curated digital experiences <br /> for the world's finest establishments.
        </p>

        <div className="space-y-6 text-left">
          <h2 className="text-[10px] font-bold text-stone-300 uppercase tracking-[0.3em] mb-4 px-2">
            Signature Locations
          </h2>
          {slugs.map((slug) => (
            <Link
              key={slug}
              href={`/${slug}`}
              className="flex items-center justify-between p-6 bg-white border border-stone-100 rounded-[2rem] hover:shadow-2xl hover:shadow-stone-200/50 transition-all duration-500 group relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-1 h-full bg-accent-gold opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <span className="text-xl font-serif font-bold text-stone-900 group-hover:translate-x-2 transition-transform duration-500 capitalize">
                {slug.replace(/-/g, ' ')}
              </span>
              <div className="w-10 h-10 rounded-full bg-stone-50 flex items-center justify-center group-hover:bg-stone-900 transition-colors duration-500">
                <svg
                  className="w-4 h-4 text-stone-400 group-hover:text-white transition-colors duration-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-20 pt-8 border-t border-stone-100">
          <p className="text-[10px] text-stone-300 uppercase tracking-[0.25em]">
            Crafted for visual excellence
          </p>
        </div>
      </div>
    </div>
  );
}

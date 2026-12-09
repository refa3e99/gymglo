import { Link } from 'react-router-dom';
import { usePageSeo } from '../lib/utils/seo';

export function NotFoundPage() {
  usePageSeo({
    title: 'Page Not Found — Gym Glo',
    description: 'The requested page could not be found on Gym Glo.',
  });

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-28 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#666666]">404</p>
      <h1 className="font-display text-5xl sm:text-6xl font-extrabold uppercase tracking-tight text-[#111111] mt-2">
        Off The Track
      </h1>
      <p className="text-sm text-[#666666] mt-3 max-w-md mx-auto">
        The page you requested does not exist or has been relocated.
      </p>
      <Link
        to="/collections/all"
        className="inline-block mt-8 px-7 py-3.5 bg-[#111111] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#C6FF00] hover:text-[#111111] transition-colors"
      >
        Return To Storefront
      </Link>
    </div>
  );
}

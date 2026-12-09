export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[4/3] bg-[#F5F5F5] mb-3" />
      <div className="h-3 w-16 bg-[#EAEAEA] mb-2" />
      <div className="h-4 w-3/4 bg-[#E5E5E5] mb-2" />
      <div className="h-4 w-16 bg-[#EAEAEA]" />
    </div>
  );
}

export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

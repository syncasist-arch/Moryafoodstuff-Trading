export default function ProductsLoading() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4EF]">
      {/* Header Spacer */}
      <div className="bg-[#06152D] border-b border-[#C59B3E]/25 h-[108px] lg:h-[124px]" />

      {/* Navy Banner Skeleton */}
      <div className="bg-[#06152D] py-14 sm:py-16 lg:py-20 border-b border-[#C59B3E]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16 space-y-3 animate-pulse">
          <div className="h-3 w-56 bg-[#C59B3E]/30" />
          <div className="h-10 sm:h-12 w-80 bg-white/10" />
          <div className="h-4 w-96 max-w-full bg-white/10" />
        </div>
      </div>

      {/* Filter & Product Grid Skeleton */}
      <div className="py-10 sm:py-14 flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16 space-y-8 animate-pulse">
          <div className="bg-white border border-[#C59B3E]/30 p-5 space-y-4">
            <div className="h-10 w-80 max-w-full bg-[#ECE7DC]" />
            <div className="flex gap-2 overflow-hidden">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-10 w-36 shrink-0 bg-[#ECE7DC]" />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="bg-white border border-[#C59B3E]/25 aspect-[3/4]"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

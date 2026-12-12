export default function HomeLoading() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4EF]">
      {/* Top Header Placeholder */}
      <div className="bg-[#06152D] border-b border-[#C59B3E]/25 h-[108px] lg:h-[124px]" />

      {/* Hero Stage Skeleton */}
      <div className="bg-[#06152D] py-14 lg:py-20 px-4 sm:px-8 lg:px-16 border-b border-[#C59B3E]/20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center animate-pulse">
          <div className="lg:col-span-7 space-y-5">
            <div className="h-3.5 w-52 bg-white/10" />
            <div className="h-14 sm:h-20 w-4/5 bg-white/10" />
            <div className="h-4 w-3/4 bg-white/10" />
            <div className="flex gap-4 pt-2">
              <div className="h-12 w-48 bg-[#C59B3E]/35" />
              <div className="h-12 w-44 bg-white/10" />
            </div>
          </div>
          <div className="lg:col-span-5 aspect-[16/10] lg:aspect-[4/4.35] bg-white/5 border border-[#C59B3E]/25" />
        </div>
      </div>

      {/* Category Showcase Grid Skeleton */}
      <div className="bg-[#ECE7DC] py-16 px-4 sm:px-8 lg:px-16 flex-1">
        <div className="max-w-7xl mx-auto space-y-10 animate-pulse">
          <div className="h-10 w-64 mx-auto bg-[#06152D]/10" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[3/4] bg-[#06152D]/10 border border-[#C59B3E]/25"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

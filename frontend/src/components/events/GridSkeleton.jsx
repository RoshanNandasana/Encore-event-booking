export default function GridSkeleton({ count = 8 }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="overflow-hidden rounded-2xl border border-white/10 bg-[#151216]">
          <div className="skeleton h-44 !rounded-none" />
          <div className="p-4">
            <div className="skeleton h-5 w-3/4" />
            <div className="skeleton mt-2 h-3.5 w-1/2" />
            <div className="mt-4 flex items-center justify-between">
              <div className="skeleton h-5 w-14" />
              <div className="skeleton h-9 w-20 !rounded-xl" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

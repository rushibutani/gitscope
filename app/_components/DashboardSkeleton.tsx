/** Placeholder with the results' shape. The page announces the loading state. */
export default function DashboardSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="skeleton h-72" />
        <div className="skeleton h-48 lg:h-72" />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="skeleton h-36" />
        ))}
      </div>
      <div className="skeleton h-80" />
      <div className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="skeleton h-56" />
        ))}
      </div>
    </div>
  );
}

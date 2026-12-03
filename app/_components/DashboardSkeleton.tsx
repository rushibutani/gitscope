/** Placeholder with the results' shape. The page announces the loading state. */
export default function DashboardSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-10">
      <div className="skeleton h-36" />
      <div className="metric-strip">
        {[1, 2, 3].map((item) => (
          <div key={item} className="metric-item">
            <div className="skeleton h-8 w-20" />
            <div className="skeleton mt-3 h-3 w-24" />
          </div>
        ))}
      </div>
      <div className="skeleton h-72" />
      <div className="grid gap-8 md:grid-cols-2">
        <div className="skeleton h-72" />
        <div className="skeleton h-72" />
      </div>
      <div className="skeleton h-80" />
    </div>
  );
}

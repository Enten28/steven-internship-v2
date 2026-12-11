export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-[#e1e7ea] ${className}`} />;
}

export function ForYouSkeleton() {
  return (
    <>
      <section className="mb-14">
        <Skeleton className="mb-6 h-8 w-[260px]" />
        <Skeleton className="h-[188px] w-[791px] max-w-full" />
      </section>
      {[0, 1].map((row) => (
        <section key={row} className="mb-14">
          <Skeleton className="mb-2 h-8 w-[260px]" />
          <Skeleton className="mb-6 h-5 w-[200px]" />
          <div className="flex gap-10 overflow-hidden">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="w-[172px] shrink-0">
                <Skeleton className="h-[204px] w-[172px]" />
                <Skeleton className="mt-2 h-5 w-[140px]" />
                <Skeleton className="mt-2 h-4 w-[100px]" />
                <Skeleton className="mt-2 h-4 w-[150px]" />
                <Skeleton className="mt-2 h-4 w-[120px]" />
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

export function BookDetailSkeleton() {
  return (
    <main className="mx-auto max-w-[1022px] pb-20 pt-10">
      <div className="flex gap-4">
        <div className="min-w-0 flex-1">
          <Skeleton className="h-10 w-[420px] max-w-full" />
          <Skeleton className="mt-4 h-5 w-[160px]" />
          <Skeleton className="mt-4 h-6 w-[320px] max-w-full" />
          <Skeleton className="mt-6 h-[110px] w-full" />
          <div className="mt-6 flex gap-4">
            <Skeleton className="h-12 w-[144px]" />
            <Skeleton className="h-12 w-[144px]" />
          </div>
          <Skeleton className="mt-6 h-6 w-[240px]" />
          <Skeleton className="mb-4 mt-8 h-6 w-[160px]" />
          <div className="flex gap-4">
            <Skeleton className="h-14 w-[170px]" />
            <Skeleton className="h-14 w-[200px]" />
          </div>
          <div className="mt-6 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-4 w-full" />
            ))}
          </div>
        </div>
        <div className="relative h-[300px] w-[300px] shrink-0">
          <Skeleton className="absolute bottom-0 left-0 right-0 h-[120px] rounded-t-full" />
          <Skeleton className="absolute left-1/2 top-0 h-[285px] w-[190px] -translate-x-1/2" />
        </div>
      </div>
    </main>
  );
}

export function SettingsSkeleton() {
  return (
    <main className="mx-auto max-w-[1022px] px-10 pb-20 pt-10">
      <Skeleton className="h-10 w-[180px]" />
      <div className="mt-6 border-t border-[#e1e7ea] py-6">
        <Skeleton className="h-6 w-[220px]" />
        <Skeleton className="mt-3 h-5 w-[120px]" />
        <Skeleton className="mt-4 h-12 w-[200px]" />
      </div>
      <div className="border-t border-[#e1e7ea] py-6">
        <Skeleton className="h-6 w-[100px]" />
        <Skeleton className="mt-3 h-5 w-[240px]" />
      </div>
    </main>
  );
}

export function ChoosePlanSkeleton() {
  return (
    <div className="min-h-screen bg-white">
      <section className="mx-auto max-w-[1522px] overflow-hidden rounded-b-[300px] bg-[#032b41] px-6 pt-[50px]">
        <div className="mx-auto flex max-w-[850px] flex-col items-center gap-3">
          <div className="h-10 w-full animate-pulse rounded bg-[#1f4659]" />
          <div className="h-10 w-2/3 animate-pulse rounded bg-[#1f4659]" />
        </div>
        <div className="mx-auto mt-12 h-6 w-[480px] max-w-full animate-pulse rounded bg-[#1f4659]" />
        <div className="mx-auto mt-10 h-[285px] w-[340px] animate-pulse rounded-t-full bg-[#1f4659]" />
      </section>

      <section className="mx-auto mt-16 grid max-w-[1022px] grid-cols-1 gap-10 px-6 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col items-center">
            <Skeleton className="h-14 w-14" />
            <Skeleton className="mt-4 h-5 w-[220px] max-w-full" />
            <Skeleton className="mt-2 h-5 w-[160px] max-w-full" />
          </div>
        ))}
      </section>

      <section className="mx-auto mt-12 flex max-w-[640px] flex-col items-center px-6 pb-24">
        <Skeleton className="h-[100px] w-full" />
        <Skeleton className="mt-4 h-[100px] w-full" />
        <Skeleton className="mt-8 h-12 w-[300px] max-w-full" />
        <Skeleton className="mt-4 h-4 w-[360px] max-w-full" />
      </section>
    </div>
  );
}
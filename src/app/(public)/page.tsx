import { RowHeader } from "@/components/ui/RowHeader";

// Milestone 1 shell. Milestone 2 replaces the placeholders with today's published artwork.
export default function TodayPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-5">
      <section className="grid gap-8 pt-6 md:grid-cols-12 md:gap-10 md:pt-12" aria-labelledby="today-title">
        <div className="aspect-[4/5] bg-soft md:col-span-7 md:aspect-[5/4]" aria-hidden />
        <div className="flex flex-col justify-center md:col-span-5">
          <p className="eyebrow mb-4 !text-accent">Today&apos;s artwork</p>
          <h1 id="today-title" className="display-xl mb-5">
            Today&apos;s lesson is being prepared
          </h1>
          <p className="max-w-[44ch] text-ink-2">
            A curator is checking every detail against its sources. Come back soon for a three-minute look at one painting.
          </p>
          <div className="mt-8">
            <button type="button" className="btn btn-primary" disabled>
              Start the lesson · 3 min
            </button>
          </div>
        </div>
      </section>

      <section className="mt-[72px]" aria-label="This week">
        <RowHeader eyebrow="One painting a day" title="This week" controls={false} />
        <div className="flex gap-3.5 overflow-hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="w-[42%] shrink-0 md:w-[calc((100%-56px)/5)]">
              <div className="aspect-[4/5] bg-soft" />
              <div className="mt-3 h-3 w-2/3 bg-soft" />
              <div className="mt-2 h-3 w-1/2 bg-soft" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

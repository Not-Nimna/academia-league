export function DashboardPreview() {
  return (
    <div className="rounded-[2rem] border border-[#ddd5c6] bg-white/92 p-5 shadow-[0_24px_70px_-38px_rgba(15,23,42,0.22)]">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-[#458bd1]">
            Academia League
          </p>
          <h3 className="text-xl font-semibold text-slate-950">
            Manage your team
          </h3>
        </div>
        <div className="rounded-full border border-[#ddd5c6] bg-[#faf8f4] px-3 py-1 text-xs text-slate-500">
          Live dashboard
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1.8fr_0.9fr]">
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["Team rank", "#2"],
              ["Budget used", "$898"],
              ["Pick value", "+42 pts"],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-2xl border border-slate-200 bg-[#faf8f4] p-4"
              >
                <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                  {label}
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-900">
                  {value}
                </p>
              </div>
            ))}
          </div>

          <div className="overflow-hidden rounded-[1.6rem] border border-slate-200 bg-white">
            <div className="grid grid-cols-[1.5fr_0.9fr_0.7fr_0.7fr] gap-3 border-b border-slate-200 px-4 py-3 text-xs uppercase tracking-[0.18em] text-slate-400">
              <span>Roster</span>
              <span>Course</span>
              <span>Value</span>
              <span>Points</span>
            </div>
            {[
              ["Aleen Chen", "SENG 513", "$220", "187"],
              ["Brianna Lee", "STAT 409", "$180", "174"],
              ["Carlos Ruiz", "CPSC 441", "$165", "161"],
              ["Diego Kim", "MATH 375", "$152", "149"],
            ].map(([name, course, value, points]) => (
              <div
                key={name}
                className="grid grid-cols-[1.5fr_0.9fr_0.7fr_0.7fr] gap-3 border-b border-slate-100 px-4 py-3 text-sm text-slate-700 last:border-b-0"
              >
                <span className="font-medium">{name}</span>
                <span>{course}</span>
                <span>{value}</span>
                <span>{points}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-[1.6rem] border border-[#bfdbf5] bg-[#edf5ff] p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[#458bd1]">
              Team performance
            </p>
            <p className="mt-3 text-3xl font-semibold text-slate-950">+47</p>
            <p className="mt-2 text-sm text-slate-500">
              points this week with steady gains across your roster.
            </p>
          </div>

          <div className="rounded-[1.6rem] border border-slate-200 bg-[#faf8f4] p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
              Upcoming deadlines
            </p>
            <div className="mt-3 space-y-3 text-sm text-slate-700">
              <div className="flex items-center justify-between">
                <span>STAT 409 Quiz 3</span>
                <span className="text-slate-400">Today</span>
              </div>
              <div className="flex items-center justify-between">
                <span>SENG 513 Reflection</span>
                <span className="text-slate-400">Tue</span>
              </div>
              <div className="flex items-center justify-between">
                <span>CPSC 441 Lab</span>
                <span className="text-slate-400">Thu</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DashboardPreview() {
  return (
    <div className="rounded-[2rem] border border-black/8 bg-[#fcfbfa] p-5 shadow-[0_24px_50px_rgba(76,68,58,0.12)]">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-[#8d857b]">
            Academia League
          </p>
          <h3 className="text-xl font-semibold text-[#282521]">
            Manage your team
          </h3>
        </div>
        <div className="rounded-full border border-[#d8d1c9] px-3 py-1 text-xs text-[#6b645c]">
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
                className="rounded-2xl bg-[#f3efe9] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
              >
                <p className="text-xs uppercase tracking-[0.18em] text-[#92897d]">
                  {label}
                </p>
                <p className="mt-2 text-lg font-semibold text-[#26221e]">
                  {value}
                </p>
              </div>
            ))}
          </div>

          <div className="overflow-hidden rounded-[1.6rem] border border-[#ece5dc] bg-white">
            <div className="grid grid-cols-[1.5fr_0.9fr_0.7fr_0.7fr] gap-3 border-b border-[#f0ebe5] px-4 py-3 text-xs uppercase tracking-[0.18em] text-[#8d857b]">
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
                className="grid grid-cols-[1.5fr_0.9fr_0.7fr_0.7fr] gap-3 border-b border-[#f6f2ec] px-4 py-3 text-sm text-[#433f39] last:border-b-0"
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
          <div className="rounded-[1.6rem] bg-[#eff5ff] p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[#6c86b6]">
              Team performance
            </p>
            <p className="mt-3 text-3xl font-semibold text-[#243c62]">+47</p>
            <p className="mt-2 text-sm text-[#5f7394]">
              points this week with steady gains across your roster.
            </p>
          </div>

          <div className="rounded-[1.6rem] bg-[#f6f3ef] p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[#8d857b]">
              Upcoming deadlines
            </p>
            <div className="mt-3 space-y-3 text-sm text-[#47423b]">
              <div className="flex items-center justify-between">
                <span>STAT 409 Quiz 3</span>
                <span className="text-[#8d857b]">Today</span>
              </div>
              <div className="flex items-center justify-between">
                <span>SENG 513 Reflection</span>
                <span className="text-[#8d857b]">Tue</span>
              </div>
              <div className="flex items-center justify-between">
                <span>CPSC 441 Lab</span>
                <span className="text-[#8d857b]">Thu</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

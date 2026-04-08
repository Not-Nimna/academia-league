import { Button } from "@/app/leagues/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/leagues/components/ui/card";
import {
  LEAGUE_CAPACITY_OPTIONS,
  LEAGUE_COURSE_TAGS,
  LEAGUE_SEMESTERS,
  LEAGUE_TYPE_OPTIONS,
  type LeagueFilterState,
} from "@/lib/features/leagues";

function FilterGroup({
  options,
  selected,
  title,
  onToggle,
}: Readonly<{
  options: readonly string[];
  selected: string[];
  title: string;
  onToggle: (value: string) => void;
}>) {
  return (
    <Card className="rounded-[24px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_18px_55px_-38px_rgba(15,23,42,0.22)]">
      <CardHeader className="border-b border-slate-200/80 px-5 py-4">
        <CardTitle className="text-[1.35rem] tracking-[-0.04em] text-slate-900">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 px-5 py-5">
        {options.map((option) => (
          <label key={option} className="flex items-center gap-3 text-base text-slate-600">
            <input
              checked={selected.includes(option)}
              className="h-4 w-4 rounded border-slate-300 accent-[#458bd1]"
              onChange={() => onToggle(option)}
              type="checkbox"
            />
            <span>{option}</span>
          </label>
        ))}
      </CardContent>
    </Card>
  );
}

export function LeagueFiltersSidebar({
  filters,
  onClear,
  onToggleFilter,
}: Readonly<{
  filters: LeagueFilterState;
  onClear: () => void;
  onToggleFilter: (group: Exclude<keyof LeagueFilterState, "search">, value: string) => void;
}>) {
  return (
    <div className="space-y-5">
      <Button
        className="h-12 w-full rounded-[18px] bg-[#458bd1] px-5 text-base text-white shadow-[0_16px_30px_-20px_rgba(69,139,209,0.8)] hover:bg-[#3b7fbe]"
        onClick={onClear}
        type="button"
      >
        Clear filters
      </Button>

      <FilterGroup
        onToggle={(value) => onToggleFilter("semester", value)}
        options={LEAGUE_SEMESTERS}
        selected={filters.semester}
        title="Semester"
      />
      <FilterGroup
        onToggle={(value) => onToggleFilter("courseTags", value)}
        options={LEAGUE_COURSE_TAGS}
        selected={filters.courseTags}
        title="Course Tags"
      />
      <FilterGroup
        onToggle={(value) => onToggleFilter("capacity", value)}
        options={LEAGUE_CAPACITY_OPTIONS}
        selected={filters.capacity}
        title="Capacity"
      />
      <FilterGroup
        onToggle={(value) => onToggleFilter("leagueType", value)}
        options={LEAGUE_TYPE_OPTIONS}
        selected={filters.leagueType}
        title="League Type"
      />
    </div>
  );
}

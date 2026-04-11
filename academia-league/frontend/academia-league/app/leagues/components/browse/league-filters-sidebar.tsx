import { Button } from "@/app/leagues/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/leagues/components/ui/card";
import type { LeagueFilterState } from "@/lib/features/leagues";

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
  availableCourseTags,
  availableSemesters,
  filters,
  onClear,
  onToggleFilter,
}: Readonly<{
  availableCourseTags?: string[];
  availableSemesters?: string[];
  filters: LeagueFilterState;
  onClear: () => void;
  onToggleFilter: (group: Exclude<keyof LeagueFilterState, "search">, value: string) => void;
}>) {
  const courseTagOptions =
    availableCourseTags && availableCourseTags.length > 0
      ? availableCourseTags
      : [];
  const semesterOptions = availableSemesters && availableSemesters.length > 0 ? availableSemesters : [];

  return (
    <div className="space-y-5">
      <Button
        className="h-12 w-full rounded-[18px] bg-[#458bd1] px-5 text-base text-white shadow-[0_16px_30px_-20px_rgba(69,139,209,0.8)] hover:bg-[#3b7fbe]"
        onClick={onClear}
        type="button"
      >
        Clear filters
      </Button>

      {semesterOptions.length > 0 ? (
        <FilterGroup
          onToggle={(value) => onToggleFilter("semester", value)}
          options={semesterOptions}
          selected={filters.semester}
          title="Semester"
        />
      ) : null}
      {courseTagOptions.length > 0 ? (
        <FilterGroup
          onToggle={(value) => onToggleFilter("courseTags", value)}
          options={courseTagOptions}
          selected={filters.courseTags}
          title="Course Tags"
        />
      ) : null}
      {semesterOptions.length === 0 && courseTagOptions.length === 0 ? (
        <Card className="rounded-[24px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_18px_55px_-38px_rgba(15,23,42,0.22)]">
          <CardHeader className="border-b border-slate-200/80 px-5 py-4">
            <CardTitle className="text-[1.35rem] tracking-[-0.04em] text-slate-900">
              Filters unavailable
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 py-5 text-sm text-slate-500">
            No league course tags or semesters are available yet.
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

"use client";

import { useDeferredValue, useEffect, useId, useState } from "react";
import { LoaderCircle, Search } from "lucide-react";

import { searchCourseCatalog } from "@/lib/features/courses/api";
import type { CourseOption } from "@/lib/features/courses/types";

import { cn } from "./cn";
import { Input } from "./input";

interface CourseSearchFieldProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  onSelectCourse?: (course: CourseOption) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  inputClassName?: string;
}

export function CourseSearchField({
  id,
  value,
  onChange,
  onSelectCourse,
  placeholder = "Search the UCalgary course catalog",
  disabled = false,
  className,
  inputClassName,
}: CourseSearchFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const deferredValue = useDeferredValue(value);
  const [results, setResults] = useState<CourseOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const query = deferredValue.trim();

    if (disabled || query.length < 2) {
      return;
    }

    let isCancelled = false;
    const timeoutId = window.setTimeout(() => {
      setIsLoading(true);

      void searchCourseCatalog(query, 8)
        .then((nextResults) => {
          if (!isCancelled) {
            setResults(nextResults);
          }
        })
        .catch(() => {
          if (!isCancelled) {
            setResults([]);
          }
        })
        .finally(() => {
          if (!isCancelled) {
            setIsLoading(false);
          }
        });
    }, 150);

    return () => {
      isCancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [deferredValue, disabled]);

  const showResults = isOpen && value.trim().length >= 2 && !disabled;

  return (
    <div className={cn("relative", className)}>
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          id={inputId}
          autoComplete="off"
          className={cn("pl-10 pr-10", inputClassName)}
          disabled={disabled}
          onBlur={() => {
            window.setTimeout(() => setIsOpen(false), 120);
          }}
          onChange={(event) => {
            const nextValue = event.target.value;
            onChange(nextValue);
            if (nextValue.trim().length < 2) {
              setResults([]);
              setIsLoading(false);
            }
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          value={value}
        />
        {!disabled && isLoading ? (
          <LoaderCircle className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-slate-400" />
        ) : null}
      </div>

      {showResults ? (
        <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-[18px] border border-slate-200 bg-white shadow-[0_18px_45px_-28px_rgba(15,23,42,0.35)]">
          {results.length > 0 ? (
            <div className="max-h-64 overflow-y-auto p-2">
              {results.map((course) => (
                <button
                  key={course.code}
                  className="flex w-full flex-col items-start rounded-[14px] px-3 py-2 text-left transition hover:bg-slate-50"
                  onClick={() => {
                    onChange(course.code);
                    onSelectCourse?.(course);
                    setIsOpen(false);
                  }}
                  onMouseDown={(event) => {
                    event.preventDefault();
                  }}
                  type="button"
                >
                  <span className="text-sm font-semibold text-slate-900">
                    {course.code}
                  </span>
                  <span className="text-xs leading-5 text-slate-500">
                    {course.title}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="px-4 py-3 text-sm text-slate-500">
              No matching courses found.
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}

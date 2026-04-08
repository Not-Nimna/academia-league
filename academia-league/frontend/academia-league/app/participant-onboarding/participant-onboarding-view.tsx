"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus, Trash2 } from "lucide-react";

import {
  getParticipantOnboardingState,
  saveParticipantSetup,
} from "@/lib/features/auth/api";
import { readLeaguesAuthSession } from "@/lib/features/leagues/api";

function normalizeCourses(courseInputs: string[]) {
  const seenCourses = new Set<string>();
  const courses: string[] = [];

  for (const courseInput of courseInputs) {
    const courseName = courseInput.trim();
    if (!courseName) {
      continue;
    }

    const courseKey = courseName.toLowerCase();
    if (seenCourses.has(courseKey)) {
      continue;
    }

    seenCourses.add(courseKey);
    courses.push(courseName);
  }

  return courses;
}

export function ParticipantOnboardingView() {
  const router = useRouter();
  const [courseInputs, setCourseInputs] = useState<string[]>([""]);
  const [major, setMajor] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const activeSession = readLeaguesAuthSession();

    if (!activeSession) {
      setIsLoading(false);
      router.replace("/login?mode=participant");
      return;
    }

    let isCancelled = false;

    void getParticipantOnboardingState()
      .then((payload) => {
        if (isCancelled) {
          return;
        }

        setCourseInputs(payload.courses.length > 0 ? payload.courses : [""]);
        setMajor(payload.user.major ?? "");
        setErrorMessage("");
      })
      .catch((error) => {
        if (isCancelled) {
          return;
        }

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Could not load your participant setup.",
        );
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [router]);

  const updateCourseInput = (index: number, value: string) => {
    setCourseInputs((currentInputs) =>
      currentInputs.map((courseInput, courseIndex) =>
        courseIndex === index ? value : courseInput,
      ),
    );
  };

  const addCourseInput = () => {
    setCourseInputs((currentInputs) => [...currentInputs, ""]);
  };

  const removeCourseInput = (index: number) => {
    setCourseInputs((currentInputs) => {
      if (currentInputs.length === 1) {
        return [""];
      }

      return currentInputs.filter((_, courseIndex) => courseIndex !== index);
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const courses = normalizeCourses(courseInputs);
    const normalizedMajor = major.trim();

    if (!normalizedMajor) {
      setErrorMessage("Enter your major before continuing.");
      return;
    }

    if (courses.length === 0) {
      setErrorMessage("Add at least one course before continuing.");
      return;
    }

    setIsSubmitting(true);

    try {
      await saveParticipantSetup({
        courses,
        major: normalizedMajor,
      });
      setErrorMessage("");
      router.push("/dashboard");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not save your participant setup right now.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-[#faf8f4] text-slate-900">
      <section className="mx-auto max-w-[760px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-[#ddd5c6] bg-white/92 p-6 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.2)] sm:p-8">
            <div className="border-b border-slate-200/80 pb-6">
              <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-400">
                First participant entry
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950">
                Course enrollment
              </h2>
              <p className="mt-3 max-w-2xl text-base leading-7 text-slate-500">
                Enter your major and the courses you want associated with your
                participant profile. Start with the courses that matter for your
                active leagues.
              </p>
            </div>

            {isLoading ? (
              <div className="flex min-h-[260px] items-center justify-center text-sm text-slate-500">
                Loading your saved courses...
              </div>
            ) : (
              <form className="space-y-5 pt-7" onSubmit={handleSubmit}>
                <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50/70 p-4">
                  <label
                    className="mb-2 block text-sm font-semibold text-slate-800"
                    htmlFor="participant-major"
                  >
                    Major
                  </label>
                  <input
                    id="participant-major"
                    type="text"
                    value={major}
                    onChange={(event) => {
                      setMajor(event.target.value);
                      setErrorMessage("");
                    }}
                    placeholder="Example: Computer Science"
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-slate-900 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-[#458bd1] focus:ring-2 focus:ring-[#458bd1]/15"
                  />
                </div>

                {courseInputs.map((courseInput, index) => (
                  <div
                    key={index}
                    className="flex flex-col gap-3 rounded-[1.5rem] border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex-1">
                      <label
                        className="mb-2 block text-sm font-semibold text-slate-800"
                        htmlFor={`course-input-${index}`}
                      >
                        Course {index + 1}
                      </label>
                      <input
                        id={`course-input-${index}`}
                        type="text"
                        value={courseInput}
                        onChange={(event) =>
                          updateCourseInput(index, event.target.value)
                        }
                        placeholder="Example: SENG 513"
                        className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-slate-900 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-[#458bd1] focus:ring-2 focus:ring-[#458bd1]/15"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => removeCourseInput(index)}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition hover:border-rose-200 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove
                    </button>
                  </div>
                ))}

                {errorMessage ? (
                  <p className="rounded-2xl border border-rose-200 bg-rose-50/80 px-4 py-3 text-sm text-rose-700">
                    {errorMessage}
                  </p>
                ) : null}

                <div className="flex flex-col gap-3 border-t border-slate-200/80 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={addCourseInput}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700"
                  >
                    <Plus className="h-4 w-4" />
                    Add another course
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#458bd1] px-6 py-3 text-sm font-medium text-white shadow-[0_16px_30px_-18px_rgba(69,139,209,0.9)] transition hover:bg-[#3b7fbe] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isSubmitting ? "Saving setup..." : "Save setup and continue"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            )}
        </div>
      </section>
    </main>
  );
}

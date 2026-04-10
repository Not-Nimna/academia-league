import { getPublicApiBaseUrl } from "@/lib/api/public-api-base";
import type { CourseOption } from "@/lib/features/courses/types";
import {
  normalizeCourseCode,
  normalizeCourseList,
} from "@/lib/features/courses/utils";

type CourseCatalogPayload = {
  courses?: Partial<CourseOption>[];
  error?: string;
  message?: string;
};

function courseApiUrl(path: string): string {
  const base = getPublicApiBaseUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  if (base) {
    return `${base}${normalizedPath}`;
  }

  if (typeof window !== "undefined") {
    return new URL(normalizedPath, window.location.origin).toString();
  }

  return normalizedPath;
}

async function parseCourseCatalogResponse(
  response: Response,
): Promise<CourseCatalogPayload> {
  const text = await response.text();
  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text) as CourseCatalogPayload;
  } catch {
    throw new Error("Course catalog returned an invalid response.");
  }
}

function mapCourseOption(rawCourse: Partial<CourseOption>): CourseOption {
  return {
    code: String(rawCourse.code ?? ""),
    title: String(rawCourse.title ?? ""),
    subject: String(rawCourse.subject ?? ""),
    subjectCode: String(rawCourse.subjectCode ?? ""),
    catalogNumber: String(rawCourse.catalogNumber ?? ""),
    label: String(rawCourse.label ?? rawCourse.code ?? ""),
  };
}

export async function searchCourseCatalog(
  query: string,
  limit = 8,
): Promise<CourseOption[]> {
  const normalizedQuery = query.trim();
  if (normalizedQuery.length < 2) {
    return [];
  }

  const url = new URL(courseApiUrl("/api/v1/courses"));
  url.searchParams.set("q", normalizedQuery);
  url.searchParams.set("limit", String(limit));

  const response = await fetch(url.toString(), {
    cache: "no-store",
  });

  const payload = await parseCourseCatalogResponse(response);
  if (!response.ok) {
    throw new Error(
      payload.error || payload.message || "Could not search the course catalog.",
    );
  }

  return Array.isArray(payload.courses)
    ? payload.courses.map((course) => mapCourseOption(course))
    : [];
}

export async function resolveCourseCatalogCodes(
  courses: string[],
): Promise<CourseOption[]> {
  const normalizedCourses = normalizeCourseList(courses);
  if (normalizedCourses.length === 0) {
    return [];
  }

  const url = new URL(courseApiUrl("/api/v1/courses"));
  url.searchParams.set("codes", normalizedCourses.join(","));

  const response = await fetch(url.toString(), {
    cache: "no-store",
  });

  const payload = await parseCourseCatalogResponse(response);
  if (!response.ok) {
    throw new Error(
      payload.error || payload.message || "Could not validate selected courses.",
    );
  }

  return Array.isArray(payload.courses)
    ? payload.courses.map((course) => mapCourseOption(course))
    : [];
}

export async function validateCourseSelection(
  courses: string[],
): Promise<string[]> {
  const normalizedCourses = normalizeCourseList(courses);
  if (normalizedCourses.length === 0) {
    return [];
  }

  const resolvedCourses = await resolveCourseCatalogCodes(normalizedCourses);
  const resolvedByCode = new Map(
    resolvedCourses.map((course) => [
      normalizeCourseCode(course.code),
      course.code,
    ]),
  );

  const invalidCourses = normalizedCourses.filter(
    (course) => !resolvedByCode.has(normalizeCourseCode(course)),
  );

  if (invalidCourses.length > 0) {
    throw new Error(
      "Courses must be selected from the University of Calgary catalog before saving.",
    );
  }

  return normalizedCourses.map(
    (course) => resolvedByCode.get(normalizeCourseCode(course)) ?? course,
  );
}

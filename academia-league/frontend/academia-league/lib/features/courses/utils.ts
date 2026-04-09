export function normalizeCourseCode(value: string): string {
  return value.trim().replace(/\s+/g, " ").toUpperCase();
}

export function normalizeCourseList(courses: string[]): string[] {
  const seenCourses = new Set<string>();
  const nextCourses: string[] = [];

  for (const course of courses) {
    const courseCode = normalizeCourseCode(course);
    if (!courseCode || seenCourses.has(courseCode)) {
      continue;
    }

    seenCourses.add(courseCode);
    nextCourses.push(courseCode);
  }

  return nextCourses;
}

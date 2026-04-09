const fs = require('fs');
const path = require('path');

const COURSE_CSV_PATH = path.resolve(__dirname, '..', '..', 'courses-uofc.csv');
const DEFAULT_SEARCH_LIMIT = 10;
const MAX_SEARCH_LIMIT = 25;

let courseCatalogCache = null;

function normalizeWhitespace(value) {
  return String(value || '')
    .replace(/^\uFEFF/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeCourseKey(value) {
  return normalizeWhitespace(value).toUpperCase();
}

function parseCsv(text) {
  const rows = [];
  let currentRow = [];
  let currentValue = '';
  let isInsideQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    const nextCharacter = text[index + 1];

    if (character === '"') {
      if (isInsideQuotes && nextCharacter === '"') {
        currentValue += '"';
        index += 1;
      } else {
        isInsideQuotes = !isInsideQuotes;
      }
      continue;
    }

    if (character === ',' && !isInsideQuotes) {
      currentRow.push(currentValue);
      currentValue = '';
      continue;
    }

    if ((character === '\n' || character === '\r') && !isInsideQuotes) {
      if (character === '\r' && nextCharacter === '\n') {
        index += 1;
      }

      currentRow.push(currentValue);
      rows.push(currentRow);
      currentRow = [];
      currentValue = '';
      continue;
    }

    currentValue += character;
  }

  if (currentValue || currentRow.length > 0) {
    currentRow.push(currentValue);
    rows.push(currentRow);
  }

  return rows;
}

function getSearchScore(course, normalizedQuery, queryTokens) {
  const code = course.code.toLowerCase();
  const label = course.label.toLowerCase();

  if (code === normalizedQuery) {
    return 0;
  }

  if (code.startsWith(normalizedQuery)) {
    return 1;
  }

  if (label.startsWith(normalizedQuery)) {
    return 2;
  }

  if (queryTokens.every((token) => code.includes(token))) {
    return 3;
  }

  if (queryTokens.every((token) => label.includes(token))) {
    return 4;
  }

  return Number.POSITIVE_INFINITY;
}

function stripSearchFields(course) {
  return {
    code: course.code,
    title: course.title,
    subject: course.subject,
    subjectCode: course.subjectCode,
    catalogNumber: course.catalogNumber,
    label: course.label,
  };
}

function buildCourseCatalog() {
  const csvText = fs.readFileSync(COURSE_CSV_PATH, 'utf8');
  const rows = parseCsv(csvText);
  const headerRow = rows[0] || [];

  const subjectIndex = headerRow.indexOf('Subject');
  const subjectCodeIndex = headerRow.indexOf('Subject code');
  const catalogNumberIndex = headerRow.indexOf('Catalog Number');
  const titleIndex = headerRow.indexOf('Long Course Title');

  if (
    subjectIndex === -1 ||
    subjectCodeIndex === -1 ||
    catalogNumberIndex === -1 ||
    titleIndex === -1
  ) {
    throw new Error('Course catalog CSV is missing required columns');
  }

  const coursesByKey = new Map();

  for (const row of rows.slice(1)) {
    const subject = normalizeWhitespace(row[subjectIndex]);
    const subjectCode = normalizeWhitespace(row[subjectCodeIndex]);
    const catalogNumber = normalizeWhitespace(row[catalogNumberIndex]);
    const title = normalizeWhitespace(row[titleIndex]);

    if (!subjectCode || !catalogNumber) {
      continue;
    }

    const code = `${subjectCode} ${catalogNumber}`;
    const courseKey = normalizeCourseKey(code);

    if (coursesByKey.has(courseKey)) {
      continue;
    }

    coursesByKey.set(courseKey, {
      code,
      title,
      subject,
      subjectCode,
      catalogNumber,
      label: title ? `${code} - ${title}` : code,
    });
  }

  const courses = Array.from(coursesByKey.values()).sort((left, right) =>
    left.code.localeCompare(right.code),
  );

  return {
    courses,
    coursesByKey,
  };
}

function getCourseCatalog() {
  if (!courseCatalogCache) {
    courseCatalogCache = buildCourseCatalog();
  }

  return courseCatalogCache;
}

function getCourseByCode(code) {
  if (!code) {
    return null;
  }

  const { coursesByKey } = getCourseCatalog();
  return coursesByKey.get(normalizeCourseKey(code)) || null;
}

function resolveCourseCodes(rawCodes) {
  if (!Array.isArray(rawCodes)) {
    return [];
  }

  const resolvedCourses = [];
  const seenCourseKeys = new Set();

  for (const rawCode of rawCodes) {
    const course = getCourseByCode(rawCode);
    if (!course) {
      continue;
    }

    const courseKey = normalizeCourseKey(course.code);
    if (seenCourseKeys.has(courseKey)) {
      continue;
    }

    seenCourseKeys.add(courseKey);
    resolvedCourses.push(stripSearchFields(course));
  }

  return resolvedCourses;
}

function searchCourses(query, options = {}) {
  const normalizedQuery = normalizeWhitespace(query).toLowerCase();
  if (!normalizedQuery) {
    return [];
  }

  const queryTokens = normalizedQuery.split(/\s+/);
  const requestedLimit = Number(options.limit);
  const limit = Number.isFinite(requestedLimit)
    ? Math.max(1, Math.min(Math.trunc(requestedLimit), MAX_SEARCH_LIMIT))
    : DEFAULT_SEARCH_LIMIT;

  const { courses } = getCourseCatalog();
  const matches = [];

  for (const course of courses) {
    const score = getSearchScore(course, normalizedQuery, queryTokens);

    if (!Number.isFinite(score)) {
      continue;
    }

    matches.push({
      ...course,
      score,
    });
  }

  matches.sort((left, right) => {
    if (left.score !== right.score) {
      return left.score - right.score;
    }

    return left.code.localeCompare(right.code);
  });

  return matches.slice(0, limit).map(stripSearchFields);
}

function normalizeAndValidateCourseList(rawCourses) {
  if (!Array.isArray(rawCourses)) {
    return {
      courses: [],
      invalidCourses: [],
    };
  }

  const courses = [];
  const invalidCourses = [];
  const seenCourseKeys = new Set();

  for (const rawCourse of rawCourses) {
    const trimmedCourse = normalizeWhitespace(rawCourse).slice(0, 150);
    if (!trimmedCourse) {
      continue;
    }

    const course = getCourseByCode(trimmedCourse);
    if (!course) {
      invalidCourses.push(trimmedCourse);
      continue;
    }

    const courseKey = normalizeCourseKey(course.code);
    if (seenCourseKeys.has(courseKey)) {
      continue;
    }

    seenCourseKeys.add(courseKey);
    courses.push(course.code);
  }

  return {
    courses,
    invalidCourses,
  };
}

module.exports = {
  getCourseByCode,
  normalizeAndValidateCourseList,
  normalizeCourseKey,
  resolveCourseCodes,
  searchCourses,
};

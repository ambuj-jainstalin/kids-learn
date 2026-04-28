import type { CatalogSnapshot, Course } from "./types.js";

export function assertCatalogSnapshot(value: CatalogSnapshot): CatalogSnapshot {
  if (!value.id || !Number.isFinite(value.version) || !Array.isArray(value.courses)) {
    throw new Error("Invalid catalog snapshot");
  }

  value.courses.forEach(assertCourse);
  return value;
}

export function assertCourse(course: Course): Course {
  if (!course.id || !course.title || !Array.isArray(course.categories)) {
    throw new Error(`Invalid course: ${course.id || "unknown"}`);
  }

  for (const category of course.categories) {
    if (!category.id || !category.title || !Array.isArray(category.modules)) {
      throw new Error(`Invalid category in course ${course.id}`);
    }

    for (const module of category.modules) {
      if (!module.id || !module.title || !Array.isArray(module.activities)) {
        throw new Error(`Invalid module in category ${category.id}`);
      }

      for (const activity of module.activities) {
        if (!activity.id || !activity.type || !activity.title || !activity.content) {
          throw new Error(`Invalid activity in module ${module.id}`);
        }
      }
    }
  }

  return course;
}

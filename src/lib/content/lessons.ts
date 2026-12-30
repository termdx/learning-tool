import gradientDescent from "../../../content/reviewed/gradient-descent.json";
import { parseLesson } from "./validate";

export const lessons = [parseLesson(gradientDescent)];

export function getLesson(id: string) {
  return lessons.find((lesson) => lesson.id === id);
}

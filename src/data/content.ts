import raw from './lessons.json';
import extra from './extras.json';
import type { Lesson } from './types';
export const lessons = raw as unknown as Lesson[];
export const chapters = extra.chapters;
export const tasks = extra.tasks as [
    string,
    number,
    string
][];
export const practice = extra.practice;
export const byId = Object.fromEntries(lessons.map(l => [l.id, l])) as Record<string, Lesson>;
export const allCases = lessons.flatMap(l => l.cases.map((c, i) => ({ l, c, i, key: `${l.id}:${i}` })));
export const titleOf = (l: Lesson) => l.chapter === 0 ? l.title : l.id === 'pr' ? 'Pull Request' : `git ${l.id}`;

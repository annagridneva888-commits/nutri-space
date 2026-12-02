import { createContext, useContext, useRef, useState, type ReactNode } from 'react';
import { initialCourses, initialRecipes, initialWebinars, type Course, type Lesson, type Recipe, type Webinar } from './data';

export type Entry = { mood: string; energy: string; note: string; joy: string; plan: string };
export type ContentItem = { id: string; title: string; date: string; kind: string; body?: string };
type LocalState = {
  favorites: string[];
  saved: string[];
  lessons: string[];
  diary: Record<string, Entry>;
  registrations: string[];
  reminders: boolean;
  lessonEdits: Record<string, Record<string, Lesson>>;
  recipeEdits: Record<string, Recipe>;
  webinarEdits: Record<string, Webinar>;
  content: ContentItem[];
  drafts: ContentItem[];
};
type State = LocalState & { courses: Course[]; recipes: Recipe[] };
const room = new URL(import.meta.env.BASE_URL, location.href).pathname;
const key = `nutri-space:v1:${room}`;
const defaults: LocalState = {
  favorites: [], saved: [], lessons: ['balance/lesson-1', 'balance/lesson-2'], diary: {},
  registrations: [], reminders: false, lessonEdits: {}, recipeEdits: {}, webinarEdits: {},
  content: [
    { id: 'feature', title: 'Три способа использовать нут', date: localDate(new Date(Date.now() + 86400000 * 2)), kind: 'Статья' },
    { id: 'list', title: 'Список покупок для семейного ужина', date: localDate(new Date(Date.now() + 86400000 * 6)), kind: 'Памятка' },
  ],
  drafts: [{ id: 'draft', title: 'Как планировать домашние заготовки', date: '', kind: 'Черновик' }],
};

function loadState(): LocalState {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? 'null');
    return data && typeof data === 'object' && !Array.isArray(data) ? { ...defaults, ...data } : defaults;
  } catch {
    return defaults;
  }
}

type Store = { state: State; update: <K extends keyof LocalState>(key: K, next: LocalState[K] | ((previous: LocalState[K]) => LocalState[K])) => void };
const StateContext = createContext<Store | null>(null);

function mergeItems<T extends { id: string }>(items: T[], edits: Record<string, T>) {
  const merged = new Map(items.map((item) => [item.id, item]));
  Object.values(edits).forEach((item) => merged.set(item.id, item));
  return [...merged.values()];
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [local, setLocal] = useState(loadState);
  const latest = useRef(local);
  const [storageError, setStorageError] = useState(false);
  const state = {
    ...local,
    courses: initialCourses.map((course) => ({ ...course, lessons: mergeItems(course.lessons, local.lessonEdits[course.id] ?? {}) })),
    recipes: mergeItems(initialRecipes, local.recipeEdits),
  };
  function update<K extends keyof LocalState>(field: K, next: LocalState[K] | ((previous: LocalState[K]) => LocalState[K])) {
    const previous = latest.current;
    const merged = { ...previous, [field]: typeof next === 'function' ? next(previous[field]) : next };
    latest.current = merged;
    setLocal(merged);
    try {
      localStorage.setItem(key, JSON.stringify(merged));
    } catch {
      setStorageError(true);
    }
  }
  return <StateContext.Provider value={{ state, update }}>
    {storageError && <p role="status" className="storage-notice">Браузер ограничил сохранение. Изменения доступны до закрытия страницы.</p>}
    {children}
  </StateContext.Provider>;
}

export function useDemo() {
  const store = useContext(StateContext);
  if (!store) throw new Error('DemoProvider is missing');
  return store;
}

export function toggle(list: string[], value: string) {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export function doneCount(course: Course, completed: string[]) {
  return course.lessons.filter((lesson) => completed.includes(`${course.id}/${lesson.id}`)).length;
}

const russianNumber = new Intl.PluralRules('ru');
export function lessonCount(count: number) {
  const word = { one: 'урок', few: 'урока', many: 'уроков', other: 'урока', zero: 'уроков', two: 'урока' };
  return `${count} ${word[russianNumber.select(count)]}`;
}

export const emptyEntry: Entry = { mood: '', energy: '', note: '', joy: '', plan: '' };

export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function displayDate(date: string, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }) {
  return new Intl.DateTimeFormat('ru-RU', options).format(new Date(date.length === 10 ? `${date}T12:00:00` : date));
}

export function upcomingWebinars(edits: State['webinarEdits']) {
  return mergeItems(initialWebinars, edits).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export function eventDate(date: string) {
  const moscow = { timeZone: 'Europe/Moscow' };
  return `${displayDate(date, { day: 'numeric', month: 'long', ...moscow })} · ${displayDate(date, { hour: '2-digit', minute: '2-digit', ...moscow })} МСК`;
}

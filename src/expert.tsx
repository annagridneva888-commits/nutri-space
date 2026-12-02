import { useState, type FormEvent } from 'react';
import { Link, NavLink, useParams } from 'react-router-dom';
import { BookOpen, CalendarDays, ClipboardList, FileText, Layers3, Radio, Sparkles, Utensils } from 'lucide-react';
import { articles, categories, type Category, type Course, type Lesson, type Recipe, type Webinar } from './data';
import { displayDate, eventDate, lessonCount, localDate, upcomingWebinars, useDemo, type ContentItem } from './state';
import { Empty, Modal, PageTitle, Progress, SectionTitle, Tag } from './ui';
import { Missing } from './library';

const tabs = [
  { id: '', label: 'Обзор', icon: Layers3 },
  { id: 'lessons', label: 'Уроки', icon: BookOpen },
  { id: 'recipes', label: 'Рецепты', icon: Utensils },
  { id: 'calendar', label: 'Календарь', icon: CalendarDays },
  { id: 'webinars', label: 'Вебинары', icon: Radio },
  { id: 'materials', label: 'Материалы', icon: FileText },
  { id: 'assistant', label: 'AI-инструменты', icon: Sparkles },
];

function field(form: FormData, name: string) {
  return String(form.get(name) ?? '').trim();
}
function lines(form: FormData, name: string) {
  return field(form, name).split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}
function submitForm(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  for (const input of event.currentTarget.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[required], textarea[required]')) {
    if (!input.value.trim()) {
      input.value = '';
      input.reportValidity();
      return null;
    }
  }
  return new FormData(event.currentTarget);
}
function upsert<T extends { id: string }>(items: T[], item: T) {
  return items.some((entry) => entry.id === item.id) ? items.map((entry) => entry.id === item.id ? item : entry) : [...items, item];
}

export function Expert() {
  const section = useParams().section ?? '';
  if (!tabs.some((tab) => tab.id === section)) return <Missing to="/expert" label="В кабинет эксперта" />;
  const panels = { '': Overview, lessons: Lessons, recipes: ManageRecipes, calendar: ContentCalendar, webinars: ManageWebinars, materials: ManageMaterials, assistant: ExpertAssistant };
  const Panel = panels[section as keyof typeof panels];
  return <>
    <PageTitle label="Режим эксперта" title="Кабинет эксперта" description="Управляйте продуктами и планируйте контент на вымышленных данных." action={<Link className="button button-outline" to="/profile">В режим участника</Link>} />
    <nav className="expert-tabs" aria-label="Разделы кабинета эксперта">{tabs.map(({ id, label, icon: Icon }) => <NavLink end to={id ? `/expert/${id}` : '/expert'} key={id}><Icon size={17} aria-hidden="true" />{label}</NavLink>)}</nav>
    <Panel />
  </>;
}

function Overview() {
  const { state } = useDemo();
  const stats = [{ label: 'Активных участников', value: 128 }, { label: 'Просмотрено уроков', value: 342 }, { label: 'Регистраций на вебинары', value: 86 }];
  return <>
    <SectionTitle title="Активность за неделю"><Tag>Вымышленные данные</Tag></SectionTitle>
    <div className="grid three">{stats.map(({ label, value }) => <div className="card reading-panel stat" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
    <div className="grid two spaced">
      <section className="card reading-panel"><h2>Образовательные продукты</h2><ul className="manage-list">{state.courses.map((course) => <li key={course.id}><Link className="text-link" to={`/academy/${course.id}`}>{course.title}</Link><small>{lessonCount(course.lessons.length)}</small></li>)}</ul></section>
      <section className="card reading-panel"><h2>Популярные разделы</h2><p className="muted">Доля визитов среди разделов за неделю.</p>
        <div className="metric-list">{[['Академия', 42], ['Рецепты', 34], ['Вебинары', 24]].map(([label, value]) => <div key={label}><span>{label}<strong>{value}%</strong></span><Progress title={String(label)} value={Number(value)} max={100} /></div>)}</div>
      </section>
    </div>
  </>;
}

function Lessons() {
  const { state, update } = useDemo();
  const [editing, setEditing] = useState<{ course: Course; lesson?: Lesson }>();
  return <>
    <SectionTitle title="Каталог уроков" />
    <div className="grid two">{state.courses.map((course) => <article className="card reading-panel" key={course.id}>
      <h3>{course.title}</h3><ul className="manage-list">{course.lessons.map((lesson) => <li key={lesson.id}><span>{lesson.title}</span><button className="text-link" onClick={() => setEditing({ course, lesson })} aria-label={`Редактировать урок «${lesson.title}»`}>Изменить</button></li>)}</ul>
      <button className="button button-outline" onClick={() => setEditing({ course })}>Добавить урок</button>
    </article>)}</div>
    {editing && <Modal title={editing.lesson ? 'Редактировать урок' : 'Новый урок'} onClose={() => setEditing(undefined)}>
      <form className="form-stack" onSubmit={(event) => {
        const form = submitForm(event);
        if (!form) return;
        const lesson = { id: editing.lesson?.id ?? crypto.randomUUID(), title: field(form, 'title'), length: Number(field(form, 'length')), text: field(form, 'text') };
        const courseId = editing.course.id;
        update('lessonEdits', (items) => ({ ...items, [courseId]: { ...items[courseId], [lesson.id]: lesson } }));
        setEditing(undefined);
      }}>
        <label>Название<input name="title" required maxLength={90} defaultValue={editing.lesson?.title} /></label>
        <label>Длительность в минутах<input name="length" required type="number" min="1" max="120" defaultValue={editing.lesson?.length ?? 8} /></label>
        <label>Конспект<textarea name="text" required rows={4} maxLength={1200} defaultValue={editing.lesson?.text} /></label>
        <button className="button button-primary" type="submit">Сохранить урок</button>
      </form>
    </Modal>}
  </>;
}

function ManageRecipes() {
  const { state, update } = useDemo();
  const [editing, setEditing] = useState<Recipe | 'new'>();
  const recipe = editing === 'new' ? undefined : editing;
  return <>
    <SectionTitle title="Каталог рецептов"><button className="button button-outline" onClick={() => setEditing('new')}>Добавить рецепт</button></SectionTitle>
    <ul className="card reading-panel manage-list">{state.recipes.map((item) => <li key={item.id}><div><Link className="text-link" to={`/recipes/${item.id}`}>{item.title}</Link><small>{item.category} · {item.time} мин</small></div><button className="text-link" onClick={() => setEditing(item)} aria-label={`Редактировать рецепт «${item.title}»`}>Изменить</button></li>)}</ul>
    {editing && <Modal title={recipe ? 'Редактировать рецепт' : 'Новый рецепт'} onClose={() => setEditing(undefined)}>
      <form className="form-stack" onSubmit={(event) => {
        const form = submitForm(event);
        if (!form) return;
        const cover = state.recipes.find((item) => item.image === field(form, 'cover')) ?? state.recipes[0];
        const entry = {
          id: recipe?.id ?? crypto.randomUUID(), title: field(form, 'title'), category: field(form, 'category') as Category,
          portions: Number(field(form, 'portions')), time: Number(field(form, 'time')), description: field(form, 'description'),
          image: cover.image, alt: cover.alt, ingredients: lines(form, 'ingredients'), steps: lines(form, 'steps'),
        };
        update('recipeEdits', (items) => ({ ...items, [entry.id]: entry }));
        setEditing(undefined);
      }}>
        <label>Название<input name="title" required maxLength={90} defaultValue={recipe?.title} /></label>
        <div className="form-pair"><label>Категория<select name="category" defaultValue={recipe?.category}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Обложка<select name="cover" defaultValue={recipe?.image}>{[...new Map(state.recipes.map((item) => [item.image, item])).values()].map((item) => <option key={item.image} value={item.image}>{item.alt}</option>)}</select></label></div>
        <div className="form-pair"><label>Время, мин<input name="time" required type="number" min="1" max="600" defaultValue={recipe?.time ?? 20} /></label><label>Порции<input name="portions" required type="number" min="1" max="20" defaultValue={recipe?.portions ?? 2} /></label></div>
        <label>Описание<textarea name="description" required rows={2} maxLength={300} defaultValue={recipe?.description} /></label>
        <label>Ингредиенты, по одному на строку<textarea name="ingredients" required rows={3} maxLength={1000} defaultValue={recipe?.ingredients.join('\n')} /></label>
        <label>Шаги приготовления, по одному на строку<textarea name="steps" required rows={3} maxLength={1600} defaultValue={recipe?.steps.join('\n')} /></label>
        <button className="button button-primary" type="submit">Сохранить рецепт</button>
      </form>
    </Modal>}
  </>;
}

function ContentCalendar() {
  const { state, update } = useDemo();
  const [editing, setEditing] = useState<ContentItem | 'new'>();
  const item = editing === 'new' ? undefined : editing;
  return <>
    <SectionTitle title="Календарь контента"><button className="button button-outline" onClick={() => setEditing('new')}>Запланировать материал</button></SectionTitle>
    <ul className="card reading-panel manage-list">{[...state.content].sort((a, b) => a.date.localeCompare(b.date)).map((entry) => <li key={entry.id}><div><strong>{entry.title}</strong><small>{displayDate(entry.date)} · {entry.kind}</small></div><button className="text-link" onClick={() => setEditing(entry)} aria-label={`Изменить материал «${entry.title}»`}>Изменить</button></li>)}</ul>
    {editing && <Modal title={item ? 'Изменить план' : 'Новый материал в календаре'} onClose={() => setEditing(undefined)}>
      <form className="form-stack" onSubmit={(event) => {
        const form = submitForm(event);
        if (!form) return;
        const entry = { id: item?.id ?? crypto.randomUUID(), title: field(form, 'title'), date: field(form, 'date'), kind: field(form, 'kind') };
        update('content', (items) => upsert(items, entry));
        setEditing(undefined);
      }}>
        <label>Название<input name="title" required maxLength={100} defaultValue={item?.title} /></label>
        <div className="form-pair"><label>Дата<input name="date" type="date" required defaultValue={item?.date ?? localDate()} /></label><label>Тип материала<select name="kind" defaultValue={item?.kind}><option>Статья</option><option>Памятка</option><option>Подборка</option></select></label></div>
        <button className="button button-primary" type="submit">Сохранить в календарь</button>
      </form>
    </Modal>}
  </>;
}

const moscowInput = (iso: string) => new Date(Date.parse(iso) + 3 * 3600000).toISOString().slice(0, 16);
function ManageWebinars() {
  const { state, update } = useDemo();
  const [editing, setEditing] = useState<Webinar | 'new'>();
  const item = editing === 'new' ? undefined : editing;
  return <>
    <SectionTitle title="Планирование вебинаров"><button className="button button-outline" onClick={() => setEditing('new')}>Запланировать вебинар</button></SectionTitle>
    <ul className="card reading-panel manage-list">{upcomingWebinars(state.webinarEdits).map((entry) => <li key={entry.id}><div><Link className="text-link" to={`/webinars/${entry.id}`}>{entry.title}</Link><small>{eventDate(entry.startsAt)}</small></div><button className="text-link" onClick={() => setEditing(entry)} aria-label={`Изменить вебинар «${entry.title}»`}>Изменить</button></li>)}</ul>
    {editing && <Modal title={item ? 'Изменить вебинар' : 'Новый вебинар'} onClose={() => setEditing(undefined)}>
      <form className="form-stack" onSubmit={(event) => {
        const form = submitForm(event);
        if (!form) return;
        const date = new Date(`${field(form, 'startsAt')}:00+03:00`);
        if (Number.isNaN(date.getTime())) return;
        const entry = { id: item?.id ?? crypto.randomUUID(), title: field(form, 'title'), startsAt: date.toISOString(), description: field(form, 'description'), agenda: lines(form, 'agenda') };
        update('webinarEdits', (items) => ({ ...items, [entry.id]: entry }));
        setEditing(undefined);
      }}>
        <label>Название<input name="title" required maxLength={100} defaultValue={item?.title} /></label>
        <label>Дата и время (МСК)<input name="startsAt" type="datetime-local" required defaultValue={item ? moscowInput(item.startsAt) : moscowInput(new Date(Date.now() + 86400000).toISOString())} /></label>
        <label>Описание<textarea name="description" required rows={2} maxLength={300} defaultValue={item?.description} /></label>
        <label>Пункты программы, по одному на строку<textarea name="agenda" required rows={3} maxLength={1200} defaultValue={item?.agenda.join('\n')} /></label>
        <button className="button button-primary" type="submit">Сохранить вебинар</button>
      </form>
    </Modal>}
  </>;
}

function ManageMaterials() {
  const { state } = useDemo();
  const [draft, setDraft] = useState<ContentItem>();
  return <div className="grid two">
    <section className="card reading-panel"><h2>Авторские материалы</h2><ul className="manage-list">{articles.map((article) => <li key={article.id}><Link className="text-link" to={`/materials/${article.id}`}>{article.title}</Link><small>{article.category}</small></li>)}</ul></section>
    <section className="card reading-panel"><h2>Черновики</h2><ul className="manage-list">{state.drafts.map((item) => <li key={item.id}><strong>{item.title}</strong><button className="text-link" onClick={() => setDraft(item)}>Открыть</button></li>)}</ul><Link className="text-link" to="/expert/assistant">Создать черновик</Link></section>
    {draft && <Modal title={draft.title} onClose={() => setDraft(undefined)}><p className="draft-text">{draft.body ?? 'Черновик о сезонных овощах, удобном хранении и двух ужинах из одной заготовки.'}</p></Modal>}
  </div>;
}

function ExpertAssistant() {
  const { update } = useDemo();
  const [topic, setTopic] = useState('Планирование семейного меню');
  const [format, setFormat] = useState('Структура вебинара');
  const [result, setResult] = useState<ContentItem>();
  const [saved, setSaved] = useState(false);
  function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const webinar = format === 'Структура вебинара';
    const body = webinar ? [
      `Вступление · 5 минут. Представьте тему «${topic}» и предложите участникам назвать один вопрос, с которым они пришли.`,
      'Разбор примера · 15 минут. Покажите материал на знакомой ситуации из домашней кухни.',
      'Практика · 15 минут. Попросите участников применить пример к одному обеду или ужину.',
      'Вопросы · 10 минут. Обсудите, какой небольшой шаг можно попробовать дома.',
    ] : [
      `Вступление. «Сегодня мы поговорим о теме “${topic}”. Вспомните одну ситуацию, в которой она оказалась актуальна для вас».`,
      'Основная часть. Покажите короткий бытовой пример и предложите аудитории обсудить два способа действия.',
      'Завершение. «Выберите один приём, к которому захотелось вернуться. Запишите его, пока пример свеж в памяти».',
    ];
    setResult({ id: crypto.randomUUID(), title: `${format} · ${topic}`, kind: format, body: body.join('\n\n'), date: localDate() });
    setSaved(false);
  }
  return <>
    <SectionTitle title="Демонстрационный AI-помощник" />
    <div className="grid two">
      <form className="card reading-panel form-stack" onSubmit={generate}>
        <h3>Подготовка выступления</h3>
        <label>Тема<select value={topic} onChange={(event) => setTopic(event.target.value)}><option>Планирование семейного меню</option><option>Домашние заготовки</option><option>Спокойное утро</option></select></label>
        <label>Формат<select value={format} onChange={(event) => setFormat(event.target.value)}><option>Структура вебинара</option><option>Сценарий выступления</option></select></label>
        <button className="button button-primary" type="submit"><Sparkles size={17} aria-hidden="true" />Сформировать черновик</button>
      </form>
      {result ? <article className="card reading-panel"><h3>{result.title}</h3><p className="draft-text">{result.body}</p>
        <button className="button button-outline" disabled={saved} onClick={() => { update('drafts', (items) => upsert(items, result)); setSaved(true); }}><ClipboardList size={17} aria-hidden="true" />{saved ? 'Черновик сохранён' : 'Сохранить в материалы'}</button></article> : <Empty>Здесь появится черновик по выбранной теме.</Empty>}
    </div>
  </>;
}

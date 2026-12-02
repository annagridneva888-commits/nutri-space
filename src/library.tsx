import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookOpen, Check, Clock3, Heart, Search, UsersRound } from 'lucide-react';
import { articles, categories, type Category, type Course } from './data';
import { doneCount, lessonCount, toggle, useDemo } from './state';
import { Back, Empty, PageTitle, Photo, Progress, RecipeCard, SaveArticle, SectionTitle, Tag } from './ui';

export function Academy() {
  const { state } = useDemo();
  return <>
    <PageTitle label="Обучение" title="Академия" description="Программы о питании, домашних привычках и заботе о себе. Учитесь в удобном темпе." />
    <div className="grid two">
      {state.courses.map((course) => <CourseCard key={course.id} course={course} />)}
    </div>
  </>;
}

function CourseCard({ course }: { course: Course }) {
  const { state } = useDemo();
  const done = doneCount(course, state.lessons);
  return <article className="card course-card">
    <Link to={`/academy/${course.id}`} className="card-photo" aria-label={course.title}><Photo name={course.image} alt="" /></Link>
    <div className="card-copy">
      <div className="meta"><span>{course.tag}</span><span><BookOpen size={15} aria-hidden="true" />{lessonCount(course.lessons.length)}</span></div>
      <h2><Link to={`/academy/${course.id}`}>{course.title}</Link></h2>
      <p>{course.description}</p>
      <Progress value={done} max={course.lessons.length} title={`Прогресс: ${course.title}`} />
      <div className="course-footer"><small>Пройдено {done} из {course.lessons.length}</small><Link className="text-link" to={`/academy/${course.id}`}>Открыть программу</Link></div>
    </div>
  </article>;
}

export function CourseDetail() {
  const { state, update } = useDemo();
  const { courseId, lessonId } = useParams();
  const course = state.courses.find((item) => item.id === courseId);
  if (!course) return <Missing to="/academy" label="В академию" />;
  const done = doneCount(course, state.lessons);
  const lesson = course.lessons.find((item) => item.id === lessonId);
  if (lessonId && !lesson) return <Missing to={`/academy/${course.id}`} label="К программе" />;
  const completionKey = lesson && `${course.id}/${lesson.id}`;
  const completed = Boolean(completionKey && state.lessons.includes(completionKey));
  const next = lesson && course.lessons[course.lessons.indexOf(lesson) + 1];
  return <>
    <Back to={lesson ? `/academy/${course.id}` : '/academy'}>{lesson ? 'К программе' : 'Академия'}</Back>
    <PageTitle label={lesson ? course.title : course.tag} title={lesson?.title ?? course.title} description={lesson ? `${lesson.length} мин · Урок ${course.lessons.indexOf(lesson) + 1} из ${course.lessons.length}` : course.description} />
    <div className="detail-grid">
      <div>
        {lesson ? <article className="card reading-panel">
          <h2>Конспект урока</h2><p>{lesson.text}</p>
          <div className="actions">
            <button className="button button-primary" aria-pressed={completed} onClick={() => { if (completionKey) update('lessons', (items) => toggle(items, completionKey)); }}><Check size={17} aria-hidden="true" />{completed ? 'Урок просмотрен' : 'Отметить просмотренным'}</button>
            {next && <Link className="button button-outline" to={`/academy/${course.id}/${next.id}`}>Следующий урок</Link>}
          </div>
        </article> : <div className="detail-photo"><Photo name={course.image} alt="" eager /></div>}
      </div>
      <aside className="card reading-panel">
        <h2>Уроки программы</h2>
        <p className="muted">Пройдено {done} из {course.lessons.length}</p>
        <Progress value={done} max={course.lessons.length} title="Прогресс программы" />
        <ol className="lesson-list">
          {course.lessons.map((item, index) => <li key={item.id}>
            <Link className={lessonId === item.id ? 'current-lesson' : ''} aria-current={lessonId === item.id ? 'page' : undefined} to={`/academy/${course.id}/${item.id}`}>
              <span className="lesson-index">{state.lessons.includes(`${course.id}/${item.id}`) ? <Check size={16} aria-label="Просмотрен" /> : index + 1}</span><span>{item.title}<small>{item.length} мин</small></span>
            </Link>
          </li>)}
        </ol>
      </aside>
    </div>
  </>;
}

export function Recipes() {
  const { state } = useDemo();
  const [category, setCategory] = useState<Category | 'Все'>('Все');
  const [query, setQuery] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const search = query.trim().toLocaleLowerCase('ru-RU').replaceAll('ё', 'е');
  const shown = state.recipes.filter((recipe) => (category === 'Все' || category === recipe.category)
    && (!onlyFavorites || state.favorites.includes(recipe.id))
    && `${recipe.title} ${recipe.ingredients.join(' ')}`.toLocaleLowerCase('ru-RU').replaceAll('ё', 'е').includes(search));
  return <>
    <PageTitle label="Домашняя кухня" title="Библиотека рецептов" description="Блюда для обычных дней, спокойных завтраков и ужинов за общим столом." />
    <div className="filter-toolbar">
      <label className="search-field"><Search size={18} aria-hidden="true" /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Поиск по названию или ингредиенту" aria-label="Поиск по рецептам" /></label>
      <button className="button button-outline" aria-pressed={onlyFavorites} onClick={() => setOnlyFavorites(!onlyFavorites)}><Heart size={17} aria-hidden="true" />Избранное</button>
    </div>
    <div className="pills" aria-label="Категории рецептов">
      {(['Все', ...categories] as const).map((item) => <button className="pill" aria-pressed={category === item} key={item} onClick={() => setCategory(item)}>{item}</button>)}
    </div>
    {shown.length ? <div className="grid three">{shown.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)}</div> : <Empty>По этим параметрам рецептов пока нет.</Empty>}
  </>;
}

export function RecipeDetail() {
  const { state, update } = useDemo();
  const { recipeId } = useParams();
  const recipe = state.recipes.find((item) => item.id === recipeId);
  if (!recipe) return <Missing to="/recipes" label="К рецептам" />;
  const favorite = state.favorites.includes(recipe.id);
  return <>
    <Back to="/recipes">Библиотека рецептов</Back>
    <PageTitle label={recipe.category} title={recipe.title} description={recipe.description} action={<button className={`button button-outline${favorite ? ' selected' : ''}`} aria-pressed={favorite} onClick={() => update('favorites', (items) => toggle(items, recipe.id))}><Heart size={18} aria-hidden="true" />{favorite ? 'В избранном' : 'В избранное'}</button>} />
    <div className="detail-grid">
      <div className="detail-photo"><Photo name={recipe.image} alt={recipe.alt} eager /></div>
      <div className="card reading-panel">
        <div className="recipe-facts"><span><Clock3 size={17} aria-hidden="true" />{recipe.time} минут</span><span><UsersRound size={17} aria-hidden="true" />Порций: {recipe.portions}</span></div>
        <h2>Ингредиенты</h2>
        <ul className="ingredients">{recipe.ingredients.map((ingredient, index) => <li key={index}>{ingredient}</li>)}</ul>
        <Link className="text-link" to={`/assistant?recipe=${recipe.id}`}>Составить список покупок</Link>
      </div>
    </div>
    <section className="card reading-panel spaced"><h2>Приготовление</h2><ol className="steps">{recipe.steps.map((step, index) => <li key={index}>{step}</li>)}</ol></section>
  </>;
}

export function Materials() {
  return <>
    <PageTitle label="Библиотека эксперта" title="Материалы" description="Статьи и практические идеи для повседневной жизни." />
    <div className="grid three">{articles.map((article) => <article className="card" key={article.id}>
      <Link className="card-photo" aria-label={article.title} to={`/materials/${article.id}`}><Photo name={article.image} alt={article.alt} /></Link>
      <div className="card-copy"><p className="meta">{article.category} · {article.time} мин</p><h2><Link to={`/materials/${article.id}`}>{article.title}</Link></h2><p>{article.lead}</p></div>
    </article>)}</div>
  </>;
}

export function ArticleDetail() {
  const { articleId } = useParams();
  const article = articles.find((item) => item.id === articleId);
  if (!article) return <Missing to="/materials" label="К материалам" />;
  return <>
    <Back to="/materials">Материалы</Back>
    <PageTitle label="Материалы эксперта" title={article.title} description={article.lead} action={<SaveArticle id={article.id} />} />
    <div className="detail-grid reading-grid">
      <article className="card reading-panel prose"><Tag>{article.time} мин чтения</Tag>{article.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</article>
      <div className="detail-photo"><Photo name={article.image} alt={article.alt} eager /></div>
    </div>
    {article.id === 'simple-table' && <section className="spaced"><SectionTitle title="Приготовить по мотивам" /><Link className="button button-outline" to="/recipes/pumpkin">Открыть рецепт с тыквой</Link></section>}
  </>;
}

export function Missing({ to = '/', label = 'На главную' }: { to?: string; label?: string }) {
  return <><PageTitle label="Навигация" title="Страница не найдена" description="Проверьте ссылку или вернитесь к нужному разделу." /><Link to={to} className="button button-primary">{label}</Link></>;
}

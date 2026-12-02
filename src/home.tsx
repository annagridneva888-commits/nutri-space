import { Link } from 'react-router-dom';
import { BookOpen, CalendarDays, Leaf, Sparkles } from 'lucide-react';
import { articles, demoParticipant } from './data';
import { doneCount, eventDate, upcomingWebinars, useDemo } from './state';
import { PageTitle, Photo, Progress, RecipeCard, SectionTitle } from './ui';

export function Home() {
  const { state } = useDemo();
  const course = state.courses[0];
  const lesson = course?.lessons.find((item) => !state.lessons.includes(`${course.id}/${item.id}`));
  const webinar = upcomingWebinars(state.webinarEdits).find((event) => event.startsAt > new Date().toISOString());
  const feature = articles[0];
  const titleBreak = feature.title.lastIndexOf(' ');
  return <>
    <PageTitle label="Ваше пространство" title={`Добро пожаловать, ${demoParticipant}`} description="Пространство знаний и заботы о себе." action={<Link to="/diary" className="button button-outline greeting-action"><Leaf size={17} aria-hidden="true" />Открыть дневник</Link>} />
    <article className="hero">
      <div className="hero-copy">
        <p className="eyebrow"><span />{feature.category}</p>
        <h2>{feature.title.slice(0, titleBreak)} <em>{feature.title.slice(titleBreak + 1)}</em></h2>
        <p>{feature.lead}</p>
        <div className="hero-actions"><Link className="button button-cream" to={`/materials/${feature.id}`}>Читать статью</Link><span>{feature.time} мин чтения</span></div>
      </div>
      <div className="hero-photo"><Photo name="hero" alt={feature.alt} eager /></div>
    </article>

    <section className="spaced">
      <SectionTitle title="К чему вернуться"><Link className="text-link" to="/academy">В академию</Link></SectionTitle>
      <div className="grid overview">
        {course && <article className="overview-card overview-learning">
          <div className="overview-top"><span className="tile-icon"><BookOpen size={19} aria-hidden="true" /></span><span className="meta">Продолжить обучение</span></div>
          <h3>{course.title}</h3>
          <div className="progress-summary"><Progress value={doneCount(course, state.lessons)} max={course.lessons.length} title="Прогресс курса" /><span>{doneCount(course, state.lessons)} из {course.lessons.length}</span></div>
          <Link className="text-link" to={lesson ? `/academy/${course.id}/${lesson.id}` : `/academy/${course.id}`}>{lesson ? 'Продолжить урок' : 'Открыть программу'}</Link>
        </article>}
        <article className="overview-card overview-events">
          <div className="overview-top"><span className="tile-icon"><CalendarDays size={19} aria-hidden="true" /></span><span className="meta">Ближайший вебинар</span></div>
          <h3>{webinar?.title ?? 'Вебинары и записи'}</h3>
          <p>{webinar ? eventDate(webinar.startsAt) : 'Загляните в архив занятий'}</p>
          <Link className="text-link" to={webinar ? `/webinars/${webinar.id}` : '/webinars'}>{webinar ? 'О вебинаре' : 'Открыть вебинары'}</Link>
        </article>
        <article className="overview-card overview-assistant">
          <div className="overview-top"><span className="tile-icon"><Sparkles size={19} aria-hidden="true" /></span><span className="meta">AI-помощник</span></div>
          <h3>Спросите о пространстве</h3>
          <p>Курсы, рецепты и записи в одном диалоге.</p>
          <Link className="text-link" to="/assistant">Открыть диалог</Link>
        </article>
      </div>
    </section>
    <section className="spaced">
      <SectionTitle title="Популярные рецепты"><Link className="text-link" to="/recipes">Все рецепты</Link></SectionTitle>
      <div className="grid three">{state.recipes.slice(0, 3).map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)}</div>
    </section>
    <section className="spaced">
      <SectionTitle title="Новые материалы"><Link className="text-link" to="/materials">Все материалы</Link></SectionTitle>
      <div className="grid two">{articles.slice(1).map((article) => <Link className="article-row" key={article.id} to={`/materials/${article.id}`}>
        <Photo name={article.image} alt={article.alt} /><span><small>{article.category} · {article.time} мин</small><strong>{article.title}</strong></span>
      </Link>)}</div>
    </section>
  </>;
}

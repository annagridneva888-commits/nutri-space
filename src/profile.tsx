import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, BookOpen, Mail, PanelTop, UserRound } from 'lucide-react';
import { articles, demoParticipant } from './data';
import { doneCount, useDemo } from './state';
import { Empty, Modal, PageTitle, Progress, RecipeCard, SectionTitle, Tag } from './ui';

export function Profile() {
  const { state, update } = useDemo();
  const [contact, setContact] = useState(false);
  const [topic, setTopic] = useState('Обучение');
  const [preview, setPreview] = useState(false);
  const favorites = state.recipes.filter((recipe) => state.favorites.includes(recipe.id));
  const saved = articles.filter((article) => state.saved.includes(article.id));
  return <>
    <PageTitle label="Ваш аккаунт" title="Профиль" description="Учебный прогресс, избранное и настройки демонстрационного профиля." />
    <div className="grid two profile-top">
      <article className="card reading-panel profile-person">
        <span className="avatar big-avatar"><UserRound size={25} aria-hidden="true" /></span>
        <div><h2>{demoParticipant}</h2><Tag>Демонстрационный профиль</Tag></div>
      </article>
      <article className="card reading-panel">
        <h2>Настройки</h2>
        <label className="switch-row"><span><Bell size={18} aria-hidden="true" />Напоминания о вебинарах</span><input type="checkbox" role="switch" checked={state.reminders} onChange={(event) => update('reminders', event.target.checked)} /></label>
        <p className="muted">Настройка хранится в браузере. В демонстрации рассылка выключена.</p>
        <div className="actions">
          <button className="button button-outline" onClick={() => { setContact(true); setPreview(false); }}><Mail size={17} aria-hidden="true" />Связь с экспертом</button>
          <Link className="button button-outline" to="/expert"><PanelTop size={17} aria-hidden="true" />Кабинет эксперта</Link>
        </div>
      </article>
    </div>
    <section className="spaced">
      <SectionTitle title="Мои программы"><Link className="text-link" to="/academy">Все программы</Link></SectionTitle>
      <div className="grid two">{state.courses.map((course) => {
        const done = doneCount(course, state.lessons);
        return <article className="card reading-panel profile-course" key={course.id}><div><BookOpen size={17} aria-hidden="true" /><Link to={`/academy/${course.id}`}>{course.title}</Link></div><Progress value={done} max={course.lessons.length} title={course.title} /><small>{done} из {course.lessons.length} уроков</small></article>;
      })}</div>
    </section>
    <section className="spaced">
      <SectionTitle title="Избранные рецепты"><Link className="text-link" to="/recipes">К рецептам</Link></SectionTitle>
      {favorites.length ? <div className="grid three">{favorites.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)}</div> : <Empty>Нажмите на сердце в карточке рецепта, чтобы сохранить его здесь.</Empty>}
    </section>
    <section className="spaced">
      <SectionTitle title="Сохранённые материалы"><Link className="text-link" to="/materials">К материалам</Link></SectionTitle>
      {saved.length ? <ul className="card reading-panel profile-saved">{saved.map((article) => <li key={article.id}><Link className="text-link" to={`/materials/${article.id}`}>{article.title}</Link></li>)}</ul> : <Empty>Сохранённые статьи появятся в этом разделе.</Empty>}
    </section>
    {contact && <Modal title="Связь с экспертом" onClose={() => setContact(false)}>
      <p>Выберите тему, чтобы посмотреть демонстрацию обращения.</p>
      <form className="form-stack" onSubmit={(event) => { event.preventDefault(); setPreview(true); }}>
        <label>Тема обращения<select value={topic} onChange={(event) => { setTopic(event.target.value); setPreview(false); }}><option>Обучение</option><option>Рецепты</option><option>Вебинары</option></select></label>
        <button className="button button-primary" type="submit">Просмотреть обращение</button>
        {preview && <p role="status" className="small-status">Обращение «{topic}» готово для просмотра. Это локальная демонстрация формы связи.</p>}
      </form>
    </Modal>}
  </>;
}

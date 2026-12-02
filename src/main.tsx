import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { BookOpen, CalendarDays, FileText, House, Menu, NotebookPen, PanelTop, Sparkles, UserRound, Utensils, X } from 'lucide-react';
import '@fontsource-variable/manrope';
import '@fontsource-variable/cormorant-garamond';
import '@fontsource-variable/cormorant-garamond/wght-italic.css';
import './styles.css';
import { demoParticipant } from './data';
import { DemoProvider } from './state';
import { Brand } from './ui';
import { Home } from './home';
import { Academy, ArticleDetail, CourseDetail, Materials, Missing, RecipeDetail, Recipes } from './library';
import { Diary } from './diary';
import { Assistant } from './assistant';
import { Recording, WebinarDetail, Webinars } from './webinars';
import { Profile } from './profile';
import { Expert } from './expert';

const mainLinks = [
  { to: '/', text: 'Главная', icon: House },
  { to: '/academy', text: 'Академия', icon: BookOpen },
  { to: '/recipes', text: 'Рецепты', icon: Utensils },
  { to: '/diary', text: 'Дневник', icon: NotebookPen },
  { to: '/profile', text: 'Профиль', icon: UserRound },
];
const resources = [
  { to: '/webinars', text: 'Вебинары', icon: CalendarDays },
  { to: '/materials', text: 'Материалы', icon: FileText },
];
const assistant = { to: '/assistant', text: 'AI-помощник', icon: Sparkles };
const expert = { to: '/expert', text: 'Кабинет эксперта', icon: PanelTop };

function NavItem({ item, onClick }: { item: typeof mainLinks[number]; onClick?: () => void }) {
  const { icon: Icon, text, to } = item;
  return <NavLink end={to === '/'} to={to} onClick={onClick}><Icon size={19} strokeWidth={1.65} aria-hidden="true" /><span>{text}</span></NavLink>;
}

function Sidebar() {
  return <aside className="sidebar">
    <Brand />
    <nav aria-label="Основная навигация" className="side-nav">
      <p className="nav-label">Пространство</p>
      {mainLinks.slice(0, 4).map((item) => <NavItem key={item.to} item={item} />)}
      <p className="nav-label nav-label-second">Библиотека</p>
      {resources.map((item) => <NavItem key={item.to} item={item} />)}
      <NavItem item={assistant} />
    </nav>
    <div className="sidebar-bottom">
      <nav className="side-nav" aria-label="Режим и профиль"><NavItem item={expert} /><NavItem item={mainLinks[4]} /></nav>
      <p className="sidebar-demo"><span />Демонстрационная версия</p>
    </div>
  </aside>;
}

function Topbar({ current }: { current: string }) {
  const [open, setOpen] = useState(false);
  return <header className="topbar">
    <div className="topbar-inner">
      <span className="crumb"><span>Пространство</span><span aria-hidden="true">/</span><strong>{current}</strong></span>
      <div className="mobile-brand"><Brand /></div>
      <div className="top-actions">
        <Link className="top-assistant" to="/assistant" aria-label="Открыть AI-помощник"><Sparkles size={17} aria-hidden="true" /><span>AI-помощник</span></Link>
        <Link className="avatar top-avatar" aria-label="Открыть профиль" to="/profile">{demoParticipant[0]}</Link>
        <button className="icon-button mobile-menu" type="button" aria-expanded={open} aria-controls="mobile-extra" aria-label={open ? 'Закрыть меню' : 'Открыть меню'} onClick={() => setOpen(!open)}>{open ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
      <nav className="mobile-extra side-nav" id="mobile-extra" aria-label="Дополнительные разделы" hidden={!open} onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false); }}>
        {[...resources, expert].map((item) => <NavItem key={item.to} item={item} onClick={() => setOpen(false)} />)}
      </nav>
    </div>
  </header>;
}

function App() {
  const location = useLocation();
  const top = '/' + location.pathname.split('/')[1];
  const current = [...mainLinks, ...resources, assistant, expert].find((item) => item.to === top)?.text ?? 'Страница';
  useEffect(() => {
    window.scrollTo(0, 0);
    const title = document.querySelector('main h1')?.textContent;
    document.title = location.pathname === '/' ? 'NUTRI SPACE — Пространство знаний и заботы о себе' : `${title ?? current} · NUTRI SPACE`;
  }, [current, location.pathname]);
  return <div className="layout">
    <Sidebar />
    <div className="workspace">
      <Topbar key={location.pathname} current={current} />
      <main className="main" id="main">
        <Routes key={location.pathname + location.search}>
          <Route path="/" element={<Home />} />
          <Route path="/academy" element={<Academy />} />
          <Route path="/academy/:courseId" element={<CourseDetail />} />
          <Route path="/academy/:courseId/:lessonId" element={<CourseDetail />} />
          <Route path="/recipes" element={<Recipes />} />
          <Route path="/recipes/:recipeId" element={<RecipeDetail />} />
          <Route path="/materials" element={<Materials />} />
          <Route path="/materials/:articleId" element={<ArticleDetail />} />
          <Route path="/diary" element={<Diary />} />
          <Route path="/assistant" element={<Assistant />} />
          <Route path="/webinars" element={<Webinars />} />
          <Route path="/webinars/:eventId" element={<WebinarDetail />} />
          <Route path="/webinars/archive/:recordingId" element={<Recording />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/expert/:section?" element={<Expert />} />
          <Route path="*" element={<Missing />} />
        </Routes>
        <footer className="footer"><span>NUTRI SPACE</span><span>Демонстрационная версия</span></footer>
      </main>
    </div>
    <nav className="mobile-nav" aria-label="Основные разделы">{mainLinks.map((item) => <NavItem key={item.to} item={item} />)}</nav>
  </div>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><HashRouter><DemoProvider><App /></DemoProvider></HashRouter></StrictMode>);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const scope = new URL(import.meta.env.BASE_URL, window.location.href);
    void navigator.serviceWorker.register(new URL('sw.js', scope), { scope: scope.pathname }).catch((error: unknown) => {
      console.info('NUTRI SPACE: автономный режим недоступен.', error);
    });
  }, { once: true });
}

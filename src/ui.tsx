import { useEffect, useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, CalendarDays, Clock3, Heart, Leaf, X } from 'lucide-react';
import { photos, type Recipe, type Webinar } from './data';
import { eventDate, toggle, useDemo } from './state';

export function Brand() {
  return <Link className="brand" to="/" aria-label="NUTRI SPACE — главная">
    <span className="brand-icon"><Leaf size={22} strokeWidth={1.55} aria-hidden="true" /></span>
    <span>NUTRI<span className="brand-space"> SPACE</span></span>
  </Link>;
}

export function PageTitle({ label, title, description, action }: { label: string; title: string; description?: string; action?: ReactNode }) {
  return <header className="page-heading">
    <div><p className="eyebrow"><span />{label}</p><h1>{title}</h1>{description && <p className="page-description">{description}</p>}</div>
    {action}
  </header>;
}

export function SectionTitle({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="section-heading"><h2>{title}</h2>{children}</div>;
}

export function Back({ to, children }: { to: string; children: ReactNode }) {
  return <Link className="back-link" to={to}>{children}</Link>;
}

export function Photo({ name, alt, className, eager = false }: { name: string; alt: string; className?: string; eager?: boolean }) {
  return <img className={className} src={photos[name]} alt={alt} decoding="async" loading={eager ? 'eager' : 'lazy'} />;
}

export function Progress({ value, max, title }: { value: number; max: number; title: string }) {
  return <div className="progress-track" role="progressbar" aria-label={title} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
    <span style={{ width: `${max ? 100 * value / max : 0}%` }} />
  </div>;
}

export function Tag({ children }: { children: ReactNode }) {
  return <span className="tag">{children}</span>;
}

export function RecipeCard({ recipe }: { recipe: Recipe }) {
  const { state, update } = useDemo();
  const favorite = state.favorites.includes(recipe.id);
  return <article className="card recipe-card">
    <Link to={`/recipes/${recipe.id}`} className="card-photo" aria-label={recipe.title}><Photo name={recipe.image} alt={recipe.alt} /></Link>
    <button className={`icon-button card-favorite${favorite ? ' selected' : ''}`} aria-pressed={favorite} aria-label={`${favorite ? 'Убрать из избранного' : 'В избранное'}: ${recipe.title}`} onClick={() => update('favorites', (items) => toggle(items, recipe.id))}><Heart size={18} aria-hidden="true" /></button>
    <div className="card-copy">
      <div className="meta"><span>{recipe.category}</span><span><Clock3 size={14} aria-hidden="true" />{recipe.time} мин</span></div>
      <h3><Link to={`/recipes/${recipe.id}`}>{recipe.title}</Link></h3>
    </div>
  </article>;
}

export function SaveArticle({ id }: { id: string }) {
  const { state, update } = useDemo();
  const saved = state.saved.includes(id);
  return <button className={`button button-outline${saved ? ' selected' : ''}`} aria-pressed={saved} onClick={() => update('saved', (items) => toggle(items, id))}>
    <Bookmark size={18} aria-hidden="true" />{saved ? 'Материал сохранён' : 'Сохранить материал'}
  </button>;
}

export function EventMeta({ event }: { event: Webinar }) {
  return <p className="event-meta"><CalendarDays size={16} aria-hidden="true" /><time dateTime={event.startsAt}>{eventDate(event.startsAt)}</time></p>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty"><Leaf size={23} aria-hidden="true" /><p>{children}</p></div>;
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog ref={dialog} onCancel={(event) => { event.preventDefault(); onClose(); }} aria-labelledby="dialog-title" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="dialog-inner">
      <div className="dialog-heading"><h2 id="dialog-title">{title}</h2><button className="icon-button" aria-label="Закрыть" onClick={onClose}><X size={21} aria-hidden="true" /></button></div>
      {children}
    </div>
  </dialog>;
}

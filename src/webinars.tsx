import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarPlus, Check, Pause, Play } from 'lucide-react';
import { recordings, type Webinar } from './data';
import { toggle, upcomingWebinars, useDemo } from './state';
import { Back, EventMeta, PageTitle, Photo, SectionTitle, Tag } from './ui';
import { Missing } from './library';

export function Webinars() {
  const { state } = useDemo();
  const future = upcomingWebinars(state.webinarEdits).filter((event) => event.startsAt > new Date().toISOString());
  return <>
    <PageTitle label="Расписание" title="Вебинары и мероприятия" description="Ближайшие встречи и записи занятий о домашней кухне." />
    <SectionTitle title="Предстоящие эфиры" />
    {future.length ? <div className="grid two">{future.map((event) => <article className="card reading-panel event-card" key={event.id}>
      <EventMeta event={event} /><h3>{event.title}</h3><p>{event.description}</p><Link to={`/webinars/${event.id}`} className="button button-outline">Подробнее и регистрация</Link>
    </article>)}</div> : <p className="card reading-panel">Пока новых встреч нет. Доступны записи занятий.</p>}
    <section className="spaced"><SectionTitle title="Архив записей" />
      <div className="grid two">{recordings.map((recording) => <article className="card recording-card" key={recording.id}>
        <div className="card-photo"><Photo name={recording.image} alt="" /></div><div className="card-copy"><p className="meta">Демо-запись · слайды</p><h3>{recording.title}</h3><Link to={`/webinars/archive/${recording.id}`} className="text-link"><Play size={15} aria-hidden="true" />Смотреть запись</Link></div>
      </article>)}</div>
    </section>
  </>;
}

function downloadCalendar(event: Webinar) {
  const format = (date: string) => new Date(date).toISOString().replace(/[-:]|\.\d{3}/g, '');
  const escape = (value: string) => value.replaceAll('\\', '\\\\').replace(/\r?\n/g, '\\n').replaceAll(';', '\\;').replaceAll(',', '\\,');
  const fold = (line: string) => {
    const encoder = new TextEncoder();
    let result = '', width = 0;
    for (const character of line) {
      const length = encoder.encode(character).length;
      if (width + length > 75) { result += '\r\n '; width = 1; }
      result += character;
      width += length;
    }
    return result;
  };
  const calendar = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NUTRI SPACE//Demo Calendar//RU', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT', `UID:${event.id}-${format(event.startsAt)}@nutri-space.invalid`, `DTSTAMP:${format(new Date().toISOString())}`,
    `DTSTART:${format(event.startsAt)}`, `DTEND:${format(new Date(Date.parse(event.startsAt) + 3600000).toISOString())}`,
    `SUMMARY:${escape(event.title)}`, `DESCRIPTION:${escape(`Демонстрационное мероприятие NUTRI SPACE. ${event.description}`)}`, 'END:VEVENT', 'END:VCALENDAR',
  ].map(fold).join('\r\n') + '\r\n';
  const url = URL.createObjectURL(new Blob([calendar], { type: 'text/calendar;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `nutri-space-${event.id}.ics`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function WebinarDetail() {
  const { eventId } = useParams();
  const { state, update } = useDemo();
  const event = upcomingWebinars(state.webinarEdits).find((item) => item.id === eventId);
  if (!event) return <Missing to="/webinars" label="К вебинарам" />;
  const registration = `${event.id}/${event.startsAt}`;
  const registered = state.registrations.includes(registration);
  return <>
    <Back to="/webinars">Вебинары</Back>
    <PageTitle label="Демонстрационный вебинар" title={event.title} description={event.description} />
    <div className="detail-grid">
      <article className="card reading-panel"><h2>Программа встречи</h2><ol className="steps">{event.agenda.map((item, index) => <li key={index}>{item}</li>)}</ol></article>
      <aside className="card reading-panel">
        <EventMeta event={event} /><h2>Участие</h2><p>Запись сохранится в этом браузере. Эфир доступен в формате демонстрации.</p>
        <div className="actions">
          {event.startsAt > new Date().toISOString() && <button className="button button-primary" aria-pressed={registered} onClick={() => update('registrations', (items) => toggle(items, registration))}>{registered && <Check size={17} aria-hidden="true" />}{registered ? 'Отменить запись' : 'Записаться на вебинар'}</button>}
          <button className="button button-outline" onClick={() => downloadCalendar(event)}><CalendarPlus size={17} aria-hidden="true" />Добавить в календарь</button>
        </div>
        <p className="small-status" role="status">{registered ? 'Демо-регистрация подтверждена.' : ''}</p>
      </aside>
    </div>
  </>;
}

export function Recording() {
  const { recordingId } = useParams();
  const recording = recordings.find((item) => item.id === recordingId);
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = (recording?.slides.length ?? 1) - 1;
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (slide >= last) setPlaying(false);
      else setSlide(slide + 1);
    }, 6500);
    return () => window.clearTimeout(timer);
  }, [last, playing, slide]);
  if (!recording) return <Missing to="/webinars" label="К вебинарам" />;
  const current = recording.slides[slide];
  return <>
    <Back to="/webinars">Вебинары</Back>
    <PageTitle label="Архив" title={recording.title} description="Демонстрационная запись в формате слайдов. Можно запустить показ или листать вручную." />
    <article className="card slide-player">
      <div className="slide-stage" aria-live={playing ? 'off' : 'polite'}><Tag>Слайд {slide + 1} из {last + 1}</Tag><h2>{current.title}</h2><p>{current.text}</p></div>
      <div className="actions slide-controls">
        <button className="button button-primary" onClick={() => { if (!playing && slide === last) setSlide(0); setPlaying(!playing); }}>{playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}{playing ? 'Пауза' : 'Воспроизвести'}</button>
        <button className="button button-outline" disabled={slide === 0} onClick={() => setSlide(slide - 1)}>Предыдущий слайд</button>
        <button className="button button-outline" disabled={slide === last} onClick={() => setSlide(slide + 1)}>Следующий слайд</button>
      </div>
    </article>
  </>;
}

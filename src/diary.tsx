import { useState, type FormEvent } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Save } from 'lucide-react';
import { displayDate, emptyEntry, localDate, useDemo, type Entry } from './state';
import { PageTitle, Tag } from './ui';

const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const moods = ['Спокойное', 'Радостное', 'Задумчивое', 'Переменчивое'];
const energyLevels = ['Много сил', 'Обычный день', 'Нужен отдых'];

export function Diary() {
  const { state, update } = useDemo();
  const today = localDate();
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [entry, setEntry] = useState<Entry>(() => state.diary[today] ?? emptyEntry);
  const [status, setStatus] = useState('');
  const year = month.getFullYear();
  const monthNumber = month.getMonth();
  const first = (new Date(year, monthNumber, 1).getDay() + 6) % 7;
  const days = Array.from({ length: new Date(year, monthNumber + 1, 0).getDate() }, (_, index) => localDate(new Date(year, monthNumber, index + 1)));

  function select(day: string) {
    setSelected(day);
    setEntry(state.diary[day] ?? emptyEntry);
    setStatus('');
  }

  function change(field: keyof Entry, value: string) {
    setEntry((previous) => ({ ...previous, [field]: value }));
    setStatus('');
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!Object.values(entry).some((value) => value.trim())) {
      setStatus('Выберите настроение или добавьте пример записи.');
      return;
    }
    update('diary', (items) => ({ ...items, [selected]: entry }));
    setStatus('Демонстрационная запись сохранена.');
  }

  return <>
    <PageTitle label="Забота о себе" title="Личный дневник" description="Выберите дату и попробуйте записать, как прошёл день. Используйте вымышленные примеры." />
    <div className="detail-grid diary-grid">
      <form className="card reading-panel form-stack" onSubmit={save}>
        <div className="dialog-heading"><h2>{displayDate(selected)}</h2>{state.diary[selected] && <Tag>Есть запись</Tag>}</div>
        <fieldset><legend>Настроение</legend><div className="pills">{moods.map((mood) => <button type="button" key={mood} className="pill" aria-pressed={entry.mood === mood} onClick={() => change('mood', entry.mood === mood ? '' : mood)}>{mood}</button>)}</div></fieldset>
        <fieldset><legend>Самочувствие</legend><div className="pills">{energyLevels.map((energy) => <button type="button" key={energy} className="pill" aria-pressed={entry.energy === energy} onClick={() => change('energy', entry.energy === energy ? '' : energy)}>{energy}</button>)}</div></fieldset>
        <label>Личные заметки<textarea rows={3} maxLength={500} value={entry.note} onChange={(event) => change('note', event.target.value)} placeholder="Например, нашла время прочитать несколько страниц" /></label>
        <label>Что сегодня порадовало<input maxLength={240} value={entry.joy} onChange={(event) => change('joy', event.target.value)} placeholder="Например, встреча с подругой" /></label>
        <label>Планы на завтра<input maxLength={240} value={entry.plan} onChange={(event) => change('plan', event.target.value)} placeholder="Например, приготовить новый завтрак" /></label>
        <div className="actions"><button className="button button-primary" type="submit"><Save size={17} aria-hidden="true" />Сохранить запись</button><span role="status" className="small-status">{status}</span></div>
      </form>
      <aside className="card reading-panel calendar-panel">
        <h2><CalendarDays size={21} aria-hidden="true" />Календарь записей</h2>
        <div className="calendar-heading">
          <button className="icon-button" aria-label="Предыдущий месяц" onClick={() => setMonth(new Date(year, monthNumber - 1, 1))}><ChevronLeft size={19} aria-hidden="true" /></button>
          <span aria-live="polite">{new Intl.DateTimeFormat('ru', { month: 'long', year: 'numeric' }).format(month)}</span>
          <button className="icon-button" aria-label="Следующий месяц" onClick={() => setMonth(new Date(year, monthNumber + 1, 1))}><ChevronRight size={19} aria-hidden="true" /></button>
        </div>
        <div className="calendar-grid">
          {weekdays.map((day) => <span className="weekday" key={day}>{day}</span>)}
          {Array.from({ length: first }, (_, index) => <span key={index} />)}
          {days.map((day) => <button className="calendar-day" key={day} aria-pressed={selected === day} aria-current={day === today ? 'date' : undefined} aria-label={`${displayDate(day)}${state.diary[day] ? ', есть запись' : ''}`} onClick={() => select(day)}>{Number(day.slice(-2))}{state.diary[day] && <span className="entry-dot" />}</button>)}
        </div>
        <p className="muted">Записи сохраняются в этом браузере.</p>
      </aside>
    </div>
  </>;
}

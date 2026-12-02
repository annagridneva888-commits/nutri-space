import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Send, Sparkles } from 'lucide-react';
import { type Recipe } from './data';
import { useDemo } from './state';
import { PageTitle } from './ui';

const suggestions = [
  'Где найти материалы моего курса?',
  'Какие вебинары запланированы?',
  'Помоги найти рецепт для семейного ужина.',
  'Где посмотреть запись последнего занятия?',
  'Составь список покупок по выбранному рецепту.',
];

type Answer = { text: string; link?: [string, string] };
type Message = { id: string; role: 'user' | 'assistant' } & Answer;
const intro: Message = { id: 'intro', role: 'assistant', text: 'Здравствуйте! Я помогу открыть урок, найти рецепт или запись вебинара. Выберите пример вопроса или напишите свой.' };

function reply(input: string, recipe: Recipe | undefined, recipes: Recipe[]): Answer {
  const question = input.toLocaleLowerCase('ru-RU').replaceAll('ё', 'е');
  if (/диагноз|лечен|лечить|лекарств|анализ|болезн|симптом|похуд|снижен.*вес|сброс.*вес|калори|медицин|беремен|аллерги|диет|давлени|диабет|боль|болит|дозиров/.test(question)) return { text: 'Я могу помочь с навигацией по NUTRI SPACE. За индивидуальными медицинскими рекомендациями обратитесь к профильному специалисту.' };
  if (/покуп|ингредиент/.test(question)) {
    if (!recipe) return { text: 'Выберите рецепт в списке внизу или откройте его в каталоге и нажмите «Составить список покупок».', link: ['/recipes', 'Библиотека рецептов'] };
    return { text: `Список покупок для блюда «${recipe.title}».\n\n${recipe.ingredients.map((item) => `• ${item}`).join('\n')}`, link: [`/recipes/${recipe.id}`, 'Открыть рецепт'] };
  }
  if (/последн|архив|запис[ьи].*(занят|вебинар)|запись.*посмотр/.test(question)) return { text: 'Последнюю демонстрационную запись «Кухонные запасы в деле» можно посмотреть в архиве.', link: ['/webinars/archive/pantry', 'Смотреть запись'] };
  if (/вебинар|эфир|расписан|мероприят/.test(question)) return { text: 'Расписание предстоящих встреч и программа каждого вебинара находятся в разделе «Вебинары». Там же можно сохранить встречу в календарь.', link: ['/webinars', 'Открыть вебинары'] };
  if (/семейн|семьи|ужин/.test(question)) {
    const dinner = recipes.find((item) => item.id === 'flatbread');
    return dinner ? { text: `Для общего стола есть «${dinner.title}» — ${dinner.time} минут, ${dinner.portions} порции.`, link: [`/recipes/${dinner.id}`, 'Открыть рецепт'] } : { text: 'В каталоге доступна категория «Семейные блюда».', link: ['/recipes', 'Открыть рецепты'] };
  }
  if (/рецепт|блюд/.test(question)) return { text: 'В каталоге можно искать по названию и ингредиентам и выбирать категории блюд.', link: ['/recipes', 'Открыть рецепты'] };
  if (/курс|урок|академи|программ/.test(question)) return { text: 'Откройте программу в Академии. Список уроков и прогресс появятся на её странице.', link: ['/academy', 'Открыть академию'] };
  if (/материал|стать/.test(question)) return { text: 'Статьи эксперта собраны в библиотеке. Сохранённые материалы появятся в профиле.', link: ['/materials', 'Открыть материалы'] };
  return { text: 'Попробуйте спросить о рецептах, курсах или вебинарах. Для примера можно выбрать одну из подсказок под диалогом.' };
}

export function Assistant() {
  const { state } = useDemo();
  const [params] = useSearchParams();
  const selected = state.recipes.find((recipe) => recipe.id === params.get('recipe'));
  const [recipeId, setRecipeId] = useState(selected?.id ?? '');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>(() => selected
    ? [intro, { id: 'selected', role: 'assistant', text: `Выбран рецепт «${selected.title}». Нажмите подсказку про список покупок.` }] : [intro]);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { if (messages.length >= 3) end.current?.scrollIntoView({ block: 'nearest' }); }, [messages]);

  function send(value: string) {
    const text = value.trim();
    if (!text) return;
    const answer = reply(text, state.recipes.find((item) => item.id === recipeId), state.recipes);
    setMessages((items) => [...items, { id: String(items.length), role: 'user', text }, { id: String(items.length + 1), role: 'assistant', ...answer }]);
    setInput('');
  }

  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); send(input); }

  return <>
    <PageTitle label="Навигация по приложению" title="AI-помощник" description="Демонстрационный помощник с готовыми ответами о курсах, рецептах и мероприятиях." />
    <div className="card chat">
      <div className="chat-header"><span className="tile-icon"><Sparkles size={19} aria-hidden="true" /></span><div><strong>Помощник NUTRI SPACE</strong><p>Работает с демонстрационным каталогом</p></div></div>
      <div className="messages" role="log" aria-label="Диалог">
        {messages.map((message) => <div key={message.id} className={`message ${message.role}`}><span>{message.role === 'assistant' ? 'Помощник' : 'Вы'}</span><p>{message.text}</p>
          {message.link && <Link className="text-link" to={message.link[0]}>{message.link[1]}</Link>}</div>)}
        <div ref={end} />
      </div>
      <div className="chat-actions">
        <div className="pills">{suggestions.map((suggestion) => <button type="button" key={suggestion} className="pill" onClick={() => send(suggestion)}>{suggestion}</button>)}</div>
        <label className="chat-select">Рецепт для списка покупок<select value={recipeId} onChange={(event) => setRecipeId(event.target.value)}><option value="">Выберите рецепт</option>{state.recipes.map((recipe) => <option key={recipe.id} value={recipe.id}>{recipe.title}</option>)}</select></label>
        <form className="chat-form" onSubmit={submit}><input value={input} onChange={(event) => setInput(event.target.value)} maxLength={240} aria-label="Сообщение" placeholder="Напишите вопрос о приложении" /><button className="button button-primary" type="submit" aria-label="Отправить сообщение" disabled={!input.trim()}><Send size={19} aria-hidden="true" /></button></form>
      </div>
    </div>
  </>;
}

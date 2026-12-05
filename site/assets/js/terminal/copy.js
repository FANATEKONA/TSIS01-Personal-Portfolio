import { summaries } from './knowledge-summary.generated.js?v=knowledge-10-5';

export const labels = {
  en: {
    title: 'AI Terminal', back: 'Back to portfolio', languages: 'Language', skip: 'Skip to terminal',
    intro: 'Ask about Yelgeldi’s projects, education, skills or roadmap.',
    noJs: 'Enable JavaScript to use AI Terminal. You can still browse the portfolio.',
    welcome: 'Ready for a question.', example: 'What is RoadSenseAI?', quick: 'Quick commands',
    log: 'Conversation', user: 'You', local: 'Local command', assistant: 'AI assistant',
    submit: 'Send', input: 'Question or command', hint: 'Enter to send · Shift+Enter for a new line',
    access: 'Demo access', accessLabel: 'Demo access code', accessHint: 'Use the demonstration code from the owner. It stays in this page.',
    privacy: 'Live questions are shared with Inception Labs. Avoid sensitive information.',
    privacyLink: 'Privacy details', busy: 'Waiting for the assistant…', checking: 'Checking service configuration…',
    cancel: 'Cancel', retry: 'Retry',
    legacyConfigured: 'Backend configured · demo code required. Provider access is checked when you send a question.',
    status: {
      configured: 'Backend configured.', accepted: 'Demo code accepted.',
      missing: 'Enter the demo code to see your quota.', invalid: 'Invalid demo code.',
      unverified: 'Could not verify authenticated quota.',
      provider: 'Mercury availability is checked when you send an AI request.',
      total: 'Total quota: {used} / {limit} used.', remaining: 'Total remaining: {remaining}.',
      daily: 'Daily quota: {used} / {limit} used · {remaining} remaining.',
      free: 'Local commands are available and do not use quota.',
    },
    cleared: 'Conversation cleared.',
    quota: {
      ready: 'Ready for your next question.',
      cooldown: 'Next request in: {time}',
      provider_wait: 'The AI provider asked to retry in {time}.',
      providerPaused: 'The AI provider has temporarily paused requests.',
      waiting: 'AI requests are temporarily paused.',
      daily: 'Daily request limit reached. The daily limit resets at 00:00 UTC.',
      total: 'Demo request limit reached. The total limit does not reset daily.',
      configuration: 'The AI server is unavailable or needs configuration.',
      connection: 'Could not reach the AI service. Check the connection or try again.',
      checking: 'Checking request availability…',
      unknown: 'Request availability could not be checked.',
      local: 'Local commands remain available.',
    },
    cmd: {
      help: 'help · about · projects · skills · roadmap · contact · clear · status\nOr type a question in your own words.',
      contact: 'The portfolio lists GitHub as its public contact.',
    },
    links: {about:'Profile', projects:'Projects', skills:'Skill Tree', roadmap:'Roadmap', contact:'GitHub contact', arena:'Debug Arena', gateway:'A* gateway', explorer:'Project Explorer', skillTree:'Skill Tree'},
    errors: {
      empty_input: 'Enter a question or a command.', too_large: 'Shorten the question to 1,000 characters or less.',
      invalid_input: 'Check the question or start a fresh conversation.', backend_missing: 'Live AI has no backend configured. Local commands are available.',
      missing_credential: 'The backend needs a provider key.', invalid_credential: 'The provider rejected the key. Ask the owner to check it.',
      unsupported_model: 'The configured model is unavailable to this account.', disabled: 'Live AI is switched off. Local commands are available.',
      access_required: 'Enter your demo code in Demo access.', not_configured: 'Live AI needs server configuration.',
      rate_limited: 'Wait for the cooldown before sending another request.', quota_exceeded: 'The demonstration request budget has been used.',
      upstream_rate: 'The provider is limiting requests. Wait and try again.', timeout: 'The request timed out.',
      network: 'Could not reach the backend.', upstream_network: 'The backend could not reach the provider.',
      upstream_error: 'The provider could not complete the request.', malformed_reply: 'The provider returned an unreadable reply.',
      empty_reply: 'The provider returned an empty reply.', output_truncated: 'The reply reached its token limit. Try a more focused question.',
      unavailable: 'The assistant is temporarily unavailable.',
      quota_unavailable: 'The quota service is unavailable.', cancelled: 'Request cancelled.', origin_denied: 'This website origin is unavailable for live AI.',
    },
  },
  ru: {
    title: 'AI Terminal', back: 'Назад в портфолио', languages: 'Язык', skip: 'К терминалу',
    intro: 'Спросите о проектах, образовании, навыках или планах Елгелды.',
    noJs: 'Включите JavaScript для AI Terminal. Портфолио доступно и без него.',
    welcome: 'Готов к вопросу.', example: 'Что такое RoadSenseAI?', quick: 'Быстрые команды',
    log: 'Разговор', user: 'Вы', local: 'Локальная команда', assistant: 'AI-ассистент',
    submit: 'Отправить', input: 'Вопрос или команда', hint: 'Enter — отправить · Shift+Enter — новая строка',
    access: 'Доступ к демо', accessLabel: 'Код доступа к демо', accessHint: 'Используйте код от владельца. Он остаётся на этой странице.',
    privacy: 'В режиме AI вопросы передаются Inception Labs. Не вводите конфиденциальные данные.',
    privacyLink: 'Политика конфиденциальности', busy: 'Ждём ответ ассистента…', checking: 'Проверяем настройки сервиса…',
    cancel: 'Отменить', retry: 'Повторить',
    legacyConfigured: 'Сервер настроен · требуется код демо. Доступ к провайдеру проверяется при запросе.',
    status: {
      configured: 'Сервер настроен.', accepted: 'Код доступа принят.',
      missing: 'Введите код демо, чтобы увидеть квоту.', invalid: 'Неверный код демо.',
      unverified: 'Не удалось подтвердить квоту с кодом демо.',
      provider: 'Доступность Mercury проверяется при отправке AI-запроса.',
      total: 'Общий лимит: {used} / {limit} использовано.', remaining: 'Осталось запросов: {remaining}.',
      daily: 'Дневной лимит: {used} / {limit} использовано · осталось {remaining}.',
      free: 'Локальные команды доступны и не расходуют квоту.',
    },
    cleared: 'Разговор очищен.',
    quota: {
      ready: 'Можно задать вопрос.',
      cooldown: 'До следующего запроса: {time}',
      provider_wait: 'Провайдер AI просит повторить попытку через {time}.',
      providerPaused: 'Провайдер AI временно приостановил запросы.',
      waiting: 'AI-запросы временно приостановлены.',
      daily: 'Дневной лимит исчерпан. Он обновляется в 00:00 UTC.',
      total: 'Лимит демонстрации исчерпан. Общий лимит не обновляется ежедневно.',
      configuration: 'Сервер AI недоступен или требует настройки.',
      connection: 'Не удалось связаться с AI. Проверьте подключение или повторите попытку.',
      checking: 'Проверяем доступность запроса…',
      unknown: 'Не удалось проверить доступность запроса.',
      local: 'Локальные команды доступны.',
    },
    cmd: {
      help: 'help · about · projects · skills · roadmap · contact · clear · status\nМожно задать вопрос своими словами.',
      contact: 'Публичный способ связи указан в разделе GitHub.',
    },
    links: {about:'Профиль', projects:'Проекты', skills:'Дерево навыков', roadmap:'Карьерный план', contact:'Связь через GitHub', arena:'Debug Arena', gateway:'A*', explorer:'Поиск по проектам', skillTree:'Дерево навыков'},
    errors: {
      empty_input: 'Введите вопрос или команду.', too_large: 'Сократите вопрос до 1 000 символов.',
      invalid_input: 'Проверьте вопрос или начните новый разговор.', backend_missing: 'Сервер AI не настроен. Локальные команды доступны.',
      missing_credential: 'Для сервера нужен ключ провайдера.', invalid_credential: 'Провайдер отклонил ключ. Владелец может проверить его.',
      unsupported_model: 'Настроенная модель недоступна этому аккаунту.', disabled: 'Режим AI выключен. Локальные команды доступны.',
      access_required: 'Введите код в разделе «Доступ к демо».', not_configured: 'Для режима AI нужно настроить сервер.',
      rate_limited: 'Дождитесь окончания паузы перед новым запросом.', quota_exceeded: 'Лимит запросов для демонстрации исчерпан.',
      upstream_rate: 'Провайдер ограничил запросы. Подождите и повторите.', timeout: 'Время ожидания истекло.',
      network: 'Не удалось подключиться к серверу.', upstream_network: 'Сервер не смог подключиться к провайдеру.',
      upstream_error: 'Провайдер не завершил запрос.', malformed_reply: 'Провайдер вернул ответ в неверном формате.',
      empty_reply: 'Провайдер вернул пустой ответ.', output_truncated: 'Ответ достиг лимита токенов. Попробуйте задать более конкретный вопрос.',
      unavailable: 'Ассистент временно недоступен.',
      quota_unavailable: 'Сервис квот недоступен.', cancelled: 'Запрос отменён.', origin_denied: 'Режим AI недоступен с этого адреса сайта.',
    },
  },
  kk: {
    title: 'AI Terminal', back: 'Портфолиоға оралу', languages: 'Тіл', skip: 'Терминалға өту',
    intro: 'Елгелдінің жобалары, білімі, дағдылары немесе жоспарлары туралы сұраңыз.',
    noJs: 'AI Terminal үшін JavaScript қосыңыз. Портфолионы онсыз да қарай аласыз.',
    welcome: 'Сұрағыңызды қойыңыз.', example: 'RoadSenseAI деген не?', quick: 'Жылдам пәрмендер',
    log: 'Әңгіме', user: 'Сіз', local: 'Жергілікті пәрмен', assistant: 'AI көмекшісі',
    submit: 'Жіберу', input: 'Сұрақ немесе пәрмен', hint: 'Enter — жіберу · Shift+Enter — жаңа жол',
    access: 'Демоға кіру', accessLabel: 'Демоға кіру коды', accessHint: 'Иесі берген кодты енгізіңіз. Код осы бетте ғана қалады.',
    privacy: 'AI режимінде сұрақтар Inception Labs қызметіне жіберіледі. Құпия ақпаратты енгізбеңіз.',
    privacyLink: 'Құпиялық туралы', busy: 'Көмекшінің жауабы күтілуде…', checking: 'Қызмет баптаулары тексерілуде…',
    cancel: 'Бас тарту', retry: 'Қайталау',
    legacyConfigured: 'Сервер бапталған · демо коды қажет. Провайдерге қолжетімділік сұрау жіберілгенде тексеріледі.',
    status: {
      configured: 'Сервер бапталған.', accepted: 'Демо коды қабылданды.',
      missing: 'Квотаны көру үшін демо кодын енгізіңіз.', invalid: 'Демо коды қате.',
      unverified: 'Демо коды арқылы квотаны растау мүмкін болмады.',
      provider: 'Mercury қолжетімділігі AI сұрауы жіберілгенде тексеріледі.',
      total: 'Жалпы лимит: {used} / {limit} пайдаланылды.', remaining: 'Қалған сұраулар: {remaining}.',
      daily: 'Күндік лимит: {used} / {limit} пайдаланылды · {remaining} қалды.',
      free: 'Жергілікті пәрмендер қолжетімді және квотаны жұмсамайды.',
    },
    cleared: 'Әңгіме тазартылды.',
    quota: {
      ready: 'Келесі сұрақты қоя аласыз.',
      cooldown: 'Келесі сұрауға дейін: {time}',
      provider_wait: 'AI провайдері {time} кейін қайталап көруді сұрады.',
      providerPaused: 'AI провайдері сұрауларды уақытша тоқтатты.',
      waiting: 'AI сұраулары уақытша кідіртілді.',
      daily: 'Күндік сұрау лимиті таусылды. Лимит UTC бойынша 00:00-де жаңарады.',
      total: 'Демо сұрауларының лимиті таусылды. Жалпы лимит күн сайын жаңармайды.',
      configuration: 'AI сервері қолжетімсіз немесе баптауды қажет етеді.',
      connection: 'AI қызметіне қосылу мүмкін болмады. Байланысты тексеріп, қайталап көріңіз.',
      checking: 'Сұрау жіберу мүмкіндігі тексерілуде…',
      unknown: 'Сұрау жіберу мүмкіндігін тексеру сәтсіз аяқталды.',
      local: 'Жергілікті пәрмендер қолжетімді.',
    },
    cmd: {
      help: 'help · about · projects · skills · roadmap · contact · clear · status\nСұрақты өз сөзіңізбен қоя аласыз.',
      contact: 'Ашық байланыс арнасы — GitHub.',
    },
    links: {about:'Профиль', projects:'Жобалар', skills:'Дағдылар ағашы', roadmap:'Мансап жоспары', contact:'GitHub арқылы байланыс', arena:'Debug Arena', gateway:'A* кіру беті', explorer:'Жобаларды іздеу', skillTree:'Дағдылар ағашы'},
    errors: {
      empty_input: 'Сұрақ немесе пәрмен енгізіңіз.', too_large: 'Сұрақты 1 000 таңбаға дейін қысқартыңыз.',
      invalid_input: 'Сұрақты тексеріңіз немесе жаңа әңгіме бастаңыз.', backend_missing: 'AI сервері бапталмаған. Жергілікті пәрмендер қолжетімді.',
      missing_credential: 'Серверге провайдер кілті қажет.', invalid_credential: 'Провайдер кілтті қабылдамады. Оны иесі тексере алады.',
      unsupported_model: 'Бапталған модель бұл аккаунтқа қолжетімсіз.', disabled: 'AI режимі өшірулі. Жергілікті пәрмендер қолжетімді.',
      access_required: 'Кодты «Демоға кіру» бөлімінде енгізіңіз.', not_configured: 'AI режимі үшін серверді баптау қажет.',
      rate_limited: 'Жаңа сұрау жібермес бұрын үзіліс аяқталғанын күтіңіз.', quota_exceeded: 'Демоға бөлінген сұраулар шегі бітті.',
      upstream_rate: 'Провайдер сұрауларды шектеді. Күтіп, қайта көріңіз.', timeout: 'Күту уақыты аяқталды.',
      network: 'Серверге қосылу мүмкін болмады.', upstream_network: 'Сервер провайдерге қосыла алмады.',
      upstream_error: 'Провайдер сұрауды аяқтай алмады.', malformed_reply: 'Провайдер жауабының пішімі жарамсыз.',
      empty_reply: 'Провайдер бос жауап қайтарды.', output_truncated: 'Жауап токен лимитіне жетті. Нақтырақ сұрақ қойып көріңіз.',
      unavailable: 'Көмекші уақытша қолжетімсіз.',
      quota_unavailable: 'Квота қызметі қолжетімсіз.', cancelled: 'Сұрау тоқтатылды.', origin_denied: 'AI режимі сайттың бұл мекенжайында қолжетімсіз.',
    },
  },
};
const summaryCopy = {
  en: {
    projects: (total, existing, planned) => `${total} projects · ${existing} existing · ${planned} planned`,
    groups: { featured: 'Featured', other: 'Other projects', future: 'Future projects' },
    skills: (total, branches, levels) => `${total} skills · ${branches} directions · ${levels} self-assessed levels`,
    stages: count => `${count} career stages`,
  },
  ru: {
    projects: (total, existing, planned) => `${total} проектов · ${existing} существующих · ${planned} в планах`,
    groups: { featured: 'Избранные', other: 'Другие проекты', future: 'Будущие проекты' },
    skills: (total, branches, levels) => `${total} навыков · ${branches} направлений · ${levels} уровней самооценки`,
    stages: count => `${count} этапа карьерного плана`,
  },
  kk: {
    projects: (total, existing, planned) => `${total} жоба · ${existing} бар · ${planned} жоспарда`,
    groups: { featured: 'Таңдаулы', other: 'Басқа жобалар', future: 'Болашақ жобалар' },
    skills: (total, branches, levels) => `${total} дағды · ${branches} бағыт · өзіндік бағалаудың ${levels} деңгейі`,
    stages: count => `Мансап жоспарының ${count} кезеңі`,
  },
};

export function localKnowledge(locale, command) {
  const data = summaries[locale];
  const copy = summaryCopy[locale];
  switch (command) {
    case 'about':
      return [data.about.name, data.about.role, data.about.education].join('\n');
    case 'projects': {
      const planned = data.projects.filter(project => project.status === 'planned').length;
      const emitGroup = ([group, heading]) => heading + '\n' + data.projects.filter(project => project.group === group)
        .map(({ name, statusLabel }) => name + ' · ' + statusLabel).join('  |  ');
      return [copy.projects(data.projects.length, data.projects.length - planned, planned),
        ...Object.entries(copy.groups).map(emitGroup)].join('\n');
    }
    case 'skills':
      return [copy.skills(data.skills.count, data.skills.branches.length, data.skills.levels.length),
        data.skills.levels.map(({ name, count }) => name + ' ' + count).join(' · ')].join('\n');
    case 'roadmap':
      return [copy.stages(data.roadmap.length), ...data.roadmap.map(({ title, period, statusLabel }) =>
        [period, title, statusLabel].join(' · '))].join('\n');
    default:
      return labels[locale].cmd[command];
  }
}

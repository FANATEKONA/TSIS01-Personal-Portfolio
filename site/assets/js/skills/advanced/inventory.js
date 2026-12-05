// Owner-approved skill levels, localized terminology and technical descriptions.
export const inventory = {
  "branches": [
    {
      "id": "languages",
      "title": {
        "en": "Programming Languages",
        "ru": "Языки программирования",
        "kk": "Бағдарламалау тілдері"
      },
      "groups": [
        {
          "id": "languages-core",
          "title": {
            "en": "Languages",
            "ru": "Языки",
            "kk": "Тілдер"
          }
        }
      ],
      "direction": false
    },
    {
      "id": "engineering",
      "title": {
        "en": "Software Engineering",
        "ru": "Программная инженерия",
        "kk": "Бағдарламалық инженерия"
      },
      "groups": [
        {
          "id": "engineering-core",
          "title": {
            "en": "Foundations",
            "ru": "Основы",
            "kk": "Негіздер"
          }
        },
        {
          "id": "engineering-design",
          "title": {
            "en": "Design",
            "ru": "Проектирование",
            "kk": "Жобалау"
          }
        },
        {
          "id": "engineering-delivery",
          "title": {
            "en": "Delivery & quality",
            "ru": "Разработка и качество",
            "kk": "Әзірлеу және сапа"
          }
        }
      ],
      "direction": false
    },
    {
      "id": "web",
      "title": {
        "en": "Web Development & Databases",
        "ru": "Веб-разработка и базы данных",
        "kk": "Веб-әзірлеу және деректер базасы"
      },
      "groups": [
        {
          "id": "web-platform",
          "title": {
            "en": "Frameworks & interfaces",
            "ru": "Фреймворки и интерфейсы",
            "kk": "Фреймворктер мен интерфейстер"
          }
        },
        {
          "id": "web-services",
          "title": {
            "en": "Application services",
            "ru": "Прикладные сервисы",
            "kk": "Қолданбалық сервистер"
          }
        },
        {
          "id": "web-data",
          "title": {
            "en": "Data & storage",
            "ru": "Данные и хранение",
            "kk": "Деректер және сақтау"
          }
        },
        {
          "id": "web-protection",
          "title": {
            "en": "Access & protection",
            "ru": "Доступ и защита",
            "kk": "Қолжетімділік және қорғау"
          }
        }
      ],
      "direction": false
    },
    {
      "id": "math",
      "title": {
        "en": "Mathematics & Statistics",
        "ru": "Математика и статистика",
        "kk": "Математика және статистика"
      },
      "groups": [
        {
          "id": "math-structure",
          "title": {
            "en": "Structures & change",
            "ru": "Структуры и изменения",
            "kk": "Құрылымдар және өзгеріс"
          }
        },
        {
          "id": "math-uncertainty",
          "title": {
            "en": "Uncertainty & data",
            "ru": "Неопределённость и данные",
            "kk": "Белгісіздік және деректер"
          }
        },
        {
          "id": "math-optimization",
          "title": {
            "en": "Optimization",
            "ru": "Оптимизация",
            "kk": "Оңтайландыру"
          }
        }
      ],
      "direction": false
    },
    {
      "id": "ml",
      "title": {
        "en": "Machine Learning",
        "ru": "Машинное обучение",
        "kk": "Машиналық оқыту"
      },
      "groups": [
        {
          "id": "ml-libraries",
          "title": {
            "en": "Libraries & tools",
            "ru": "Библиотеки и инструменты",
            "kk": "Кітапханалар мен құралдар"
          }
        },
        {
          "id": "ml-data",
          "title": {
            "en": "Data preparation",
            "ru": "Подготовка данных",
            "kk": "Деректерді дайындау"
          }
        },
        {
          "id": "ml-models",
          "title": {
            "en": "Classical algorithms",
            "ru": "Классические алгоритмы",
            "kk": "Классикалық алгоритмдер"
          }
        },
        {
          "id": "ml-evaluation",
          "title": {
            "en": "Model evaluation",
            "ru": "Оценка качества",
            "kk": "Сапаны бағалау"
          }
        },
        {
          "id": "ml-learning",
          "title": {
            "en": "Further directions",
            "ru": "Другие направления",
            "kk": "Қосымша бағыттар"
          }
        }
      ],
      "direction": true
    },
    {
      "id": "deep",
      "title": {
        "en": "Deep Learning & Computer Vision",
        "ru": "Глубокое обучение и компьютерное зрение",
        "kk": "Терең оқыту және компьютерлік көру"
      },
      "groups": [
        {
          "id": "deep-frameworks",
          "title": {
            "en": "Frameworks",
            "ru": "Фреймворки",
            "kk": "Фреймворктер"
          }
        },
        {
          "id": "deep-networks",
          "title": {
            "en": "Neural network foundations",
            "ru": "Основы нейронных сетей",
            "kk": "Нейрондық желі негіздері"
          }
        },
        {
          "id": "deep-vision",
          "title": {
            "en": "Computer vision",
            "ru": "Компьютерное зрение",
            "kk": "Компьютерлік көру"
          }
        },
        {
          "id": "deep-agents",
          "title": {
            "en": "Intelligent agents",
            "ru": "Интеллектуальные агенты",
            "kk": "Зияткерлік агенттер"
          }
        },
        {
          "id": "deep-gen",
          "title": {
            "en": "Generative AI",
            "ru": "Генеративный ИИ",
            "kk": "Генеративті ЖИ"
          }
        }
      ],
      "direction": true
    },
    {
      "id": "tools",
      "title": {
        "en": "Tools & Infrastructure",
        "ru": "Инструменты и инфраструктура",
        "kk": "Құралдар және инфрақұрылым"
      },
      "groups": [
        {
          "id": "tools-workflow",
          "title": {
            "en": "Development workflow",
            "ru": "Рабочая среда",
            "kk": "Әзірлеу ортасы"
          }
        },
        {
          "id": "tools-runtime",
          "title": {
            "en": "Runtime & delivery",
            "ru": "Запуск и поставка",
            "kk": "Орындау және жеткізу"
          }
        },
        {
          "id": "tools-integration",
          "title": {
            "en": "Integration & operations",
            "ru": "Интеграция и эксплуатация",
            "kk": "Интеграция және пайдалану"
          }
        }
      ],
      "direction": false
    },
    {
      "id": "autonomy",
      "title": {
        "en": "Autonomous Systems",
        "ru": "Автономные системы",
        "kk": "Автономды жүйелер"
      },
      "groups": [
        {
          "id": "autonomy-navigation",
          "title": {
            "en": "Planning & navigation",
            "ru": "Планирование и навигация",
            "kk": "Жоспарлау және навигация"
          }
        },
        {
          "id": "autonomy-perception",
          "title": {
            "en": "Perception & localization",
            "ru": "Восприятие и локализация",
            "kk": "Қабылдау және орнын анықтау"
          }
        },
        {
          "id": "autonomy-platforms",
          "title": {
            "en": "Control & platforms",
            "ru": "Управление и платформы",
            "kk": "Басқару және платформалар"
          }
        }
      ],
      "direction": true
    }
  ],
  "skills": [
    {
      "id": "python",
      "branch": "languages",
      "group": "languages-core",
      "level": "advanced",
      "name": {
        "en": "Python",
        "ru": "Python",
        "kk": "Python"
      },
      "description": {
        "en": "General-purpose language used for scripting, software and ML. The owner’s primary language.",
        "ru": "Язык общего назначения для скриптов, приложений и ML. Основной язык автора.",
        "kk": "Скрипттер, қолданбалар және ML үшін жалпы мақсаттағы тіл. Автордың негізгі тілі."
      },
      "mark": "Py",
      "aliases": [
        "py"
      ],
      "links": [
        {
          "project": "roadsense",
          "type": "used"
        },
        {
          "project": "fighttrack",
          "type": "used"
        },
        {
          "project": "almafare",
          "type": "planned"
        }
      ]
    },
    {
      "id": "java",
      "branch": "languages",
      "group": "languages-core",
      "level": "intermediate",
      "name": {
        "en": "Java",
        "ru": "Java",
        "kk": "Java"
      },
      "description": {
        "en": "Statically typed language commonly used for object-oriented JVM applications.",
        "ru": "Статически типизированный язык для объектно-ориентированных приложений на JVM.",
        "kk": "JVM ортасындағы объектіге бағытталған қолданбаларға арналған статикалық типтелетін тіл."
      },
      "mark": "J",
      "aliases": [
        "jvm"
      ],
      "links": [
        {
          "project": "university",
          "type": "used"
        }
      ]
    },
    {
      "id": "javascript",
      "branch": "languages",
      "group": "languages-core",
      "level": "intermediate",
      "name": {
        "en": "JavaScript",
        "ru": "JavaScript",
        "kk": "JavaScript"
      },
      "description": {
        "en": "Language for web interactions and application logic in browsers and other runtimes.",
        "ru": "Язык для веб-интерактивности и прикладной логики в браузерах и других средах.",
        "kk": "Браузерлерде және өзге орындау орталарында веб-интерактивтілік пен қолданба логикасына арналған тіл."
      },
      "mark": "JS",
      "aliases": [
        "js ecmascript"
      ],
      "links": [
        {
          "project": "portfolio",
          "type": "used"
        }
      ]
    },
    {
      "id": "typescript",
      "branch": "languages",
      "group": "languages-core",
      "level": "foundation",
      "name": {
        "en": "TypeScript",
        "ru": "TypeScript",
        "kk": "TypeScript"
      },
      "description": {
        "en": "JavaScript with static types and compile-time checks.",
        "ru": "JavaScript со статическими типами и проверками при компиляции.",
        "kk": "Статикалық типтері және компиляция кезіндегі тексерістері бар JavaScript."
      },
      "mark": "TS",
      "aliases": [
        "ts"
      ],
      "links": [
        {
          "project": "fighttrack",
          "type": "used"
        }
      ]
    },
    {
      "id": "sql",
      "branch": "languages",
      "group": "languages-core",
      "level": "intermediate",
      "name": {
        "en": "SQL",
        "ru": "SQL",
        "kk": "SQL"
      },
      "description": {
        "en": "Declarative language for querying and updating relational data.",
        "ru": "Декларативный язык запросов и изменения данных в реляционных базах.",
        "kk": "Реляциялық деректерді сұрауға және өзгертуге арналған декларативті тіл."
      },
      "mark": "SQL",
      "aliases": [
        "structured query language"
      ],
      "links": []
    },
    {
      "id": "algorithms",
      "branch": "engineering",
      "group": "engineering-core",
      "level": "intermediate",
      "name": {
        "en": "Algorithms",
        "ru": "Алгоритмы",
        "kk": "Алгоритмдер"
      },
      "description": {
        "en": "Step-by-step methods for solving problems and reasoning about computational cost.",
        "ru": "Пошаговые способы решения задач и оценки вычислительной сложности.",
        "kk": "Есептерді кезеңмен шешу және есептеу күрделілігін бағалау тәсілдері."
      },
      "mark": "ALG",
      "aliases": [
        "complexity"
      ],
      "links": [
        {
          "project": "portfolio",
          "type": "activity"
        }
      ]
    },
    {
      "id": "data-structures",
      "branch": "engineering",
      "group": "engineering-core",
      "level": "advanced",
      "name": {
        "en": "Data Structures",
        "ru": "Структуры данных",
        "kk": "Деректер құрылымдары"
      },
      "description": {
        "en": "Ways to organize and access data, including collections, trees and graphs.",
        "ru": "Способы организации и доступа к данным, включая коллекции, деревья и графы.",
        "kk": "Жинақтар, ағаштар және графтар арқылы деректерді ұйымдастыру және оларға қол жеткізу тәсілдері."
      },
      "mark": "DS",
      "aliases": [],
      "links": []
    },
    {
      "id": "object-oriented-programming",
      "branch": "engineering",
      "group": "engineering-core",
      "level": "advanced",
      "name": {
        "en": "Object-Oriented Programming",
        "ru": "Объектно-ориентированное программирование",
        "kk": "Объектіге бағытталған бағдарламалау"
      },
      "description": {
        "en": "Organizing software around objects, encapsulated state and behavior.",
        "ru": "Организация ПО вокруг объектов с инкапсулированным состоянием и поведением.",
        "kk": "Бағдарламаны күйі мен әрекеті инкапсуляцияланған объектілер айналасында ұйымдастыру."
      },
      "mark": "OOP",
      "aliases": [
        "oop ооп"
      ],
      "links": [
        {
          "project": "university",
          "type": "activity"
        }
      ]
    },
    {
      "id": "solid-principles",
      "branch": "engineering",
      "group": "engineering-core",
      "level": "intermediate",
      "name": {
        "en": "SOLID Principles",
        "ru": "Принципы SOLID",
        "kk": "SOLID қағидаттары"
      },
      "description": {
        "en": "Five design principles for keeping responsibilities and dependencies manageable.",
        "ru": "Пять принципов проектирования для управления обязанностями и зависимостями.",
        "kk": "Жауапкершіліктер мен тәуелділіктерді басқаруға арналған бес жобалау қағидаты."
      },
      "mark": "SP",
      "aliases": [
        "solid"
      ],
      "links": []
    },
    {
      "id": "design-patterns",
      "branch": "engineering",
      "group": "engineering-design",
      "level": "intermediate",
      "name": {
        "en": "Design Patterns",
        "ru": "Паттерны проектирования",
        "kk": "Жобалау үлгілері"
      },
      "description": {
        "en": "Reusable design approaches to recurring problems in software structure and behavior.",
        "ru": "Повторно используемые подходы к типовым задачам структуры и поведения ПО.",
        "kk": "Бағдарламаның құрылымы мен әрекетінде қайталанатын мәселелердің қайта қолданылатын шешімдері."
      },
      "mark": "DP",
      "aliases": [],
      "links": []
    },
    {
      "id": "software-architecture",
      "branch": "engineering",
      "group": "engineering-design",
      "level": "intermediate",
      "name": {
        "en": "Software Architecture",
        "ru": "Архитектура ПО",
        "kk": "Бағдарламалық архитектура"
      },
      "description": {
        "en": "Defining system components, boundaries, interactions and quality trade-offs.",
        "ru": "Определение компонентов, границ, взаимодействий и компромиссов по качеству системы.",
        "kk": "Жүйенің құрамдастарын, шекараларын, өзара әрекетін және сапаға қатысты ымыраларды анықтау."
      },
      "mark": "SA",
      "aliases": [],
      "links": []
    },
    {
      "id": "requirements-engineering",
      "branch": "engineering",
      "group": "engineering-delivery",
      "level": "advanced",
      "name": {
        "en": "Requirements Engineering",
        "ru": "Инженерия требований",
        "kk": "Талаптар инженериясы"
      },
      "description": {
        "en": "Eliciting, specifying, validating and tracing software requirements.",
        "ru": "Выявление, описание, проверка и трассировка требований к ПО.",
        "kk": "Бағдарламалық талаптарды анықтау, сипаттау, тексеру және қадағалау."
      },
      "mark": "RE",
      "aliases": [],
      "links": [
        {
          "project": "portfolio",
          "type": "activity"
        }
      ]
    },
    {
      "id": "software-testing",
      "branch": "engineering",
      "group": "engineering-delivery",
      "level": "advanced",
      "name": {
        "en": "Software Testing",
        "ru": "Тестирование ПО",
        "kk": "Бағдарламалық жасақтаманы тестілеу"
      },
      "description": {
        "en": "Checking software behavior against expected outcomes at appropriate levels.",
        "ru": "Проверка поведения ПО относительно ожидаемых результатов на разных уровнях.",
        "kk": "Бағдарламаның әрекетін тиісті деңгейлерде күтілетін нәтижелермен салыстырып тексеру."
      },
      "mark": "ST",
      "aliases": [
        "qa"
      ],
      "links": [
        {
          "project": "portfolio",
          "type": "activity"
        }
      ]
    },
    {
      "id": "debugging-refactoring",
      "branch": "engineering",
      "group": "engineering-delivery",
      "level": "advanced",
      "name": {
        "en": "Debugging & Refactoring",
        "ru": "Отладка и рефакторинг",
        "kk": "Жөндеу және рефакторинг"
      },
      "description": {
        "en": "Finding the cause of defects and improving code structure while preserving behavior.",
        "ru": "Поиск причин дефектов и улучшение структуры кода с сохранением поведения.",
        "kk": "Ақау себептерін табу және әрекетті сақтай отырып код құрылымын жақсарту."
      },
      "mark": "DR",
      "aliases": [],
      "links": [
        {
          "project": "portfolio",
          "type": "activity"
        }
      ]
    },
    {
      "id": "uml-system-modeling",
      "branch": "engineering",
      "group": "engineering-delivery",
      "level": "advanced",
      "name": {
        "en": "UML & System Modeling",
        "ru": "UML и моделирование систем",
        "kk": "UML және жүйелерді модельдеу"
      },
      "description": {
        "en": "Using standard diagrams to describe system structures and interactions.",
        "ru": "Использование стандартных диаграмм для описания структур и взаимодействий системы.",
        "kk": "Жүйе құрылымы мен өзара әрекетін стандартты диаграммалар арқылы сипаттау."
      },
      "mark": "UML",
      "aliases": [
        "uml"
      ],
      "links": [
        {
          "project": "portfolio",
          "type": "activity"
        }
      ]
    },
    {
      "id": "agile-scrum",
      "branch": "engineering",
      "group": "engineering-delivery",
      "level": "planned",
      "name": {
        "en": "Agile & Scrum",
        "ru": "Agile и Scrum",
        "kk": "Agile және Scrum"
      },
      "description": {
        "en": "Iterative delivery approaches, including Scrum roles, events and work artifacts.",
        "ru": "Итеративная разработка, включая роли, события и артефакты Scrum.",
        "kk": "Scrum рөлдерін, оқиғаларын және жұмыс артефактілерін қамтитын итерациялық әзірлеу."
      },
      "mark": "AS",
      "aliases": [
        "agile scrum"
      ],
      "links": []
    },
    {
      "id": "clean-code",
      "branch": "engineering",
      "group": "engineering-delivery",
      "level": "learning",
      "name": {
        "en": "Clean Code",
        "ru": "Чистый код",
        "kk": "Таза код"
      },
      "description": {
        "en": "Writing readable, cohesive code with clear names and responsibilities.",
        "ru": "Написание понятного, связного кода с ясными именами и обязанностями.",
        "kk": "Атаулары мен жауапкершіліктері түсінікті, біртұтас код жазу."
      },
      "mark": "CC",
      "aliases": [],
      "links": []
    },
    {
      "id": "django",
      "branch": "web",
      "group": "web-platform",
      "level": "intermediate",
      "name": {
        "en": "Django",
        "ru": "Django",
        "kk": "Django"
      },
      "description": {
        "en": "Python web framework with routing, data models and server-side tools.",
        "ru": "Веб-фреймворк Python с маршрутизацией, моделями данных и серверными инструментами.",
        "kk": "Маршруттау, дерек модельдері және сервер құралдары бар Python веб-фреймворкі."
      },
      "mark": "DJA",
      "aliases": [],
      "links": [
        {
          "project": "fighttrack",
          "type": "used"
        }
      ]
    },
    {
      "id": "django-rest-framework",
      "branch": "web",
      "group": "web-platform",
      "level": "intermediate",
      "name": {
        "en": "Django REST Framework",
        "ru": "Django REST Framework",
        "kk": "Django REST Framework"
      },
      "description": {
        "en": "Django toolkit for building web APIs with serializers and views.",
        "ru": "Инструменты Django для создания веб-API с сериализаторами и представлениями.",
        "kk": "Сериализаторлар мен көріністер арқылы веб-API құруға арналған Django құралдары."
      },
      "mark": "DRF",
      "aliases": [
        "drf"
      ],
      "links": []
    },
    {
      "id": "angular",
      "branch": "web",
      "group": "web-platform",
      "level": "foundation",
      "name": {
        "en": "Angular",
        "ru": "Angular",
        "kk": "Angular"
      },
      "description": {
        "en": "TypeScript framework for building component-based web interfaces.",
        "ru": "Фреймворк TypeScript для компонентных веб-интерфейсов.",
        "kk": "Компоненттік веб-интерфейстер жасауға арналған TypeScript фреймворкі."
      },
      "mark": "ANG",
      "aliases": [],
      "links": [
        {
          "project": "fighttrack",
          "type": "used"
        }
      ]
    },
    {
      "id": "rest-api",
      "branch": "web",
      "group": "web-services",
      "level": "intermediate",
      "name": {
        "en": "REST API",
        "ru": "REST API",
        "kk": "REST API"
      },
      "description": {
        "en": "Resource-oriented interfaces using HTTP methods and representations.",
        "ru": "Интерфейсы, ориентированные на ресурсы и использующие методы и представления HTTP.",
        "kk": "HTTP әдістері мен көріністерін қолданатын, ресурстарға бағытталған интерфейстер."
      },
      "mark": "API",
      "aliases": [
        "rest restful http"
      ],
      "links": []
    },
    {
      "id": "frontend-development",
      "branch": "web",
      "group": "web-services",
      "level": "foundation",
      "name": {
        "en": "Frontend Development",
        "ru": "Фронтенд-разработка",
        "kk": "Фронтенд әзірлеу"
      },
      "description": {
        "en": "Building browser interfaces and interactions, including responsive layout and accessibility.",
        "ru": "Создание интерфейсов и взаимодействий в браузере с адаптивностью и доступностью.",
        "kk": "Бейімделгіш әрі қолжетімді браузер интерфейстері мен әрекеттесулерін әзірлеу."
      },
      "mark": "FD",
      "aliases": [
        "frontend front end"
      ],
      "links": [
        {
          "project": "fighttrack",
          "type": "activity"
        }
      ]
    },
    {
      "id": "backend-development",
      "branch": "web",
      "group": "web-services",
      "level": "intermediate",
      "name": {
        "en": "Backend Development",
        "ru": "Бэкенд-разработка",
        "kk": "Бэкенд әзірлеу"
      },
      "description": {
        "en": "Implementing server-side application logic, data access and services.",
        "ru": "Реализация серверной логики, доступа к данным и сервисов.",
        "kk": "Қолданбаның серверлік логикасын, деректерге қатынауды және сервистерді іске асыру."
      },
      "mark": "BD",
      "aliases": [
        "backend back end"
      ],
      "links": [
        {
          "project": "fighttrack",
          "type": "activity"
        }
      ]
    },
    {
      "id": "authentication-authorization",
      "branch": "web",
      "group": "web-protection",
      "level": "intermediate",
      "name": {
        "en": "Authentication & Authorization",
        "ru": "Аутентификация и авторизация",
        "kk": "Аутентификация және авторизация"
      },
      "description": {
        "en": "Verifying identity and deciding which resources or actions that identity may access.",
        "ru": "Проверка личности и определение доступных ей ресурсов и действий.",
        "kk": "Тұлғаны тексеру және оған рұқсат етілген ресурстар мен әрекеттерді анықтау."
      },
      "mark": "AA",
      "aliases": [
        "auth access control"
      ],
      "links": []
    },
    {
      "id": "postgresql",
      "branch": "web",
      "group": "web-data",
      "level": "intermediate",
      "name": {
        "en": "PostgreSQL",
        "ru": "PostgreSQL",
        "kk": "PostgreSQL"
      },
      "description": {
        "en": "Relational database system with SQL, transactions and rich data types.",
        "ru": "Реляционная СУБД с SQL, транзакциями и широким набором типов данных.",
        "kk": "SQL, транзакциялар және кеңейтілген дерек түрлері бар реляциялық ДҚБЖ."
      },
      "mark": "PG",
      "aliases": [
        "postgres"
      ],
      "links": []
    },
    {
      "id": "sqlite",
      "branch": "web",
      "group": "web-data",
      "level": "planned",
      "name": {
        "en": "SQLite",
        "ru": "SQLite",
        "kk": "SQLite"
      },
      "description": {
        "en": "Embedded relational database that stores data in a local file.",
        "ru": "Встраиваемая реляционная база, хранящая данные в локальном файле.",
        "kk": "Деректерді жергілікті файлда сақтайтын кіріктірілген реляциялық деректер базасы."
      },
      "mark": "SQL",
      "aliases": [],
      "links": []
    },
    {
      "id": "database-design",
      "branch": "web",
      "group": "web-data",
      "level": "foundation",
      "name": {
        "en": "Database Design",
        "ru": "Проектирование баз данных",
        "kk": "Деректер базасын жобалау"
      },
      "description": {
        "en": "Modeling entities, relationships, keys and integrity constraints.",
        "ru": "Моделирование сущностей, связей, ключей и ограничений целостности.",
        "kk": "Нысандарды, байланыстарды, кілттерді және тұтастық шектеулерін модельдеу."
      },
      "mark": "DD",
      "aliases": [
        "schema erd"
      ],
      "links": []
    },
    {
      "id": "fastapi",
      "branch": "web",
      "group": "web-platform",
      "level": "planned",
      "name": {
        "en": "FastAPI",
        "ru": "FastAPI",
        "kk": "FastAPI"
      },
      "description": {
        "en": "Python framework for typed HTTP APIs and generated interface documentation.",
        "ru": "Фреймворк Python для типизированных HTTP API и автоматической документации интерфейсов.",
        "kk": "Типтелген HTTP API және автоматты интерфейс құжаттамасына арналған Python фреймворкі."
      },
      "mark": "FAS",
      "aliases": [],
      "links": []
    },
    {
      "id": "web-security",
      "branch": "web",
      "group": "web-protection",
      "level": "foundation",
      "name": {
        "en": "Web Security",
        "ru": "Веб-безопасность",
        "kk": "Веб-қауіпсіздік"
      },
      "description": {
        "en": "Protecting web applications through secure defaults, validation and access controls.",
        "ru": "Защита веб-приложений с помощью безопасных настроек, валидации и управления доступом.",
        "kk": "Қауіпсіз әдепкі баптаулар, тексеру және қолжетімділікті басқару арқылы веб-қолданбаларды қорғау."
      },
      "mark": "WS",
      "aliases": [],
      "links": []
    },
    {
      "id": "linear-algebra",
      "branch": "math",
      "group": "math-structure",
      "level": "learning",
      "name": {
        "en": "Linear Algebra",
        "ru": "Линейная алгебра",
        "kk": "Сызықтық алгебра"
      },
      "description": {
        "en": "Studying vectors, matrices and linear transformations.",
        "ru": "Изучение векторов, матриц и линейных преобразований.",
        "kk": "Векторларды, матрицаларды және сызықтық түрлендірулерді зерттеу."
      },
      "mark": "LA",
      "aliases": [],
      "links": []
    },
    {
      "id": "calculus",
      "branch": "math",
      "group": "math-structure",
      "level": "intermediate",
      "name": {
        "en": "Calculus",
        "ru": "Математический анализ",
        "kk": "Математикалық талдау"
      },
      "description": {
        "en": "Studying rates of change and accumulation with derivatives and integrals.",
        "ru": "Изучение скоростей изменения и накопления с помощью производных и интегралов.",
        "kk": "Туындылар мен интегралдар арқылы өзгеріс жылдамдығы мен жинақталуды зерттеу."
      },
      "mark": "CAL",
      "aliases": [],
      "links": []
    },
    {
      "id": "probability-theory",
      "branch": "math",
      "group": "math-uncertainty",
      "level": "advanced",
      "name": {
        "en": "Probability Theory",
        "ru": "Теория вероятностей",
        "kk": "Ықтималдық теориясы"
      },
      "description": {
        "en": "Reasoning about random events and uncertainty using mathematical models.",
        "ru": "Математическое моделирование случайных событий и неопределённости.",
        "kk": "Кездейсоқ оқиғалар мен белгісіздікті математикалық модельдермен қарастыру."
      },
      "mark": "PT",
      "aliases": [],
      "links": []
    },
    {
      "id": "descriptive-statistics",
      "branch": "math",
      "group": "math-uncertainty",
      "level": "advanced",
      "name": {
        "en": "Descriptive Statistics",
        "ru": "Описательная статистика",
        "kk": "Сипаттамалық статистика"
      },
      "description": {
        "en": "Summarizing data with measures of center, spread and distribution shape.",
        "ru": "Описание данных через показатели центра, разброса и формы распределения.",
        "kk": "Деректерді орталық, шашырау және таралу пішіні көрсеткіштерімен сипаттау."
      },
      "mark": "DS",
      "aliases": [],
      "links": []
    },
    {
      "id": "mathematical-optimization",
      "branch": "math",
      "group": "math-optimization",
      "level": "learning",
      "name": {
        "en": "Mathematical Optimization",
        "ru": "Математическая оптимизация",
        "kk": "Математикалық оңтайландыру"
      },
      "description": {
        "en": "Finding solutions that minimize or maximize an objective under given constraints.",
        "ru": "Поиск решений, минимизирующих или максимизирующих цель при заданных ограничениях.",
        "kk": "Берілген шектеулерде мақсаттық функцияны азайтатын не арттыратын шешімдерді іздеу."
      },
      "mark": "MO",
      "aliases": [],
      "links": []
    },
    {
      "id": "discrete-mathematics",
      "branch": "math",
      "group": "math-structure",
      "level": "intermediate",
      "name": {
        "en": "Discrete Mathematics",
        "ru": "Дискретная математика",
        "kk": "Дискретті математика"
      },
      "description": {
        "en": "Studying discrete structures such as sets, logic, graphs and combinatorics.",
        "ru": "Изучение дискретных структур, включая множества, логику, графы и комбинаторику.",
        "kk": "Жиындар, логика, графтар және комбинаторика сияқты дискретті құрылымдарды зерттеу."
      },
      "mark": "DM",
      "aliases": [],
      "links": []
    },
    {
      "id": "numpy",
      "branch": "ml",
      "group": "ml-libraries",
      "level": "intermediate",
      "name": {
        "en": "NumPy",
        "ru": "NumPy",
        "kk": "NumPy"
      },
      "description": {
        "en": "Python library for multidimensional arrays and numerical computation.",
        "ru": "Библиотека Python для многомерных массивов и численных вычислений.",
        "kk": "Көпөлшемді массивтер мен сандық есептеулерге арналған Python кітапханасы."
      },
      "mark": "NP",
      "aliases": [],
      "links": [
        {
          "project": "almafare",
          "type": "planned"
        }
      ]
    },
    {
      "id": "pandas",
      "branch": "ml",
      "group": "ml-libraries",
      "level": "intermediate",
      "name": {
        "en": "Pandas",
        "ru": "Pandas",
        "kk": "Pandas"
      },
      "description": {
        "en": "Python library for manipulating and analyzing tabular data.",
        "ru": "Библиотека Python для обработки и анализа табличных данных.",
        "kk": "Кестелік деректерді өңдеуге және талдауға арналған Python кітапханасы."
      },
      "mark": "PAN",
      "aliases": [
        "dataframe"
      ],
      "links": [
        {
          "project": "almafare",
          "type": "planned"
        }
      ]
    },
    {
      "id": "matplotlib-seaborn",
      "branch": "ml",
      "group": "ml-libraries",
      "level": "intermediate",
      "name": {
        "en": "Matplotlib & Seaborn",
        "ru": "Matplotlib и Seaborn",
        "kk": "Matplotlib және Seaborn"
      },
      "description": {
        "en": "Complementary Python libraries for plotting and statistical visualization.",
        "ru": "Взаимодополняющие библиотеки Python для графиков и статистической визуализации.",
        "kk": "Графиктер мен статистикалық визуалдауға арналған өзара толықтырушы Python кітапханалары."
      },
      "mark": "MS",
      "aliases": [
        "matplotlib seaborn"
      ],
      "links": []
    },
    {
      "id": "scikit-learn",
      "branch": "ml",
      "group": "ml-libraries",
      "level": "intermediate",
      "name": {
        "en": "Scikit-learn",
        "ru": "Scikit-learn",
        "kk": "Scikit-learn"
      },
      "description": {
        "en": "Python toolkit for preprocessing, classical ML models and evaluation.",
        "ru": "Набор инструментов Python для предобработки, классических моделей ML и их оценки.",
        "kk": "Алдын ала өңдеу, классикалық ML модельдері және оларды бағалауға арналған Python құралдары."
      },
      "mark": "SK",
      "aliases": [
        "sklearn"
      ],
      "links": [
        {
          "project": "almafare",
          "type": "planned"
        }
      ]
    },
    {
      "id": "exploratory-data-analysis",
      "branch": "ml",
      "group": "ml-data",
      "level": "foundation",
      "name": {
        "en": "Exploratory Data Analysis",
        "ru": "Разведочный анализ данных",
        "kk": "Деректерді барлау талдауы"
      },
      "description": {
        "en": "Examining data distributions, patterns, anomalies and relationships before modeling.",
        "ru": "Изучение распределений, закономерностей, аномалий и связей до моделирования.",
        "kk": "Модельдеуге дейін таралуды, заңдылықтарды, ауытқуларды және байланыстарды зерттеу."
      },
      "mark": "EDA",
      "aliases": [
        "eda"
      ],
      "links": []
    },
    {
      "id": "data-preprocessing",
      "branch": "ml",
      "group": "ml-data",
      "level": "intermediate",
      "name": {
        "en": "Data Preprocessing",
        "ru": "Предобработка данных",
        "kk": "Деректерді алдын ала өңдеу"
      },
      "description": {
        "en": "Cleaning, transforming and encoding data before analysis or training.",
        "ru": "Очистка, преобразование и кодирование данных перед анализом или обучением.",
        "kk": "Талдау не оқыту алдында деректерді тазалау, түрлендіру және кодтау."
      },
      "mark": "DP",
      "aliases": [],
      "links": [
        {
          "project": "almafare",
          "type": "planned"
        }
      ]
    },
    {
      "id": "feature-engineering",
      "branch": "ml",
      "group": "ml-data",
      "level": "learning",
      "name": {
        "en": "Feature Engineering",
        "ru": "Конструирование признаков",
        "kk": "Белгілерді құрастыру"
      },
      "description": {
        "en": "Constructing and selecting model inputs from available data.",
        "ru": "Создание и отбор входных признаков модели из имеющихся данных.",
        "kk": "Қолжетімді деректерден модельдің кіріс белгілерін құрастыру және іріктеу."
      },
      "mark": "FE",
      "aliases": [],
      "links": [
        {
          "project": "almafare",
          "type": "planned"
        }
      ]
    },
    {
      "id": "linear-regression",
      "branch": "ml",
      "group": "ml-models",
      "level": "advanced",
      "name": {
        "en": "Linear Regression",
        "ru": "Линейная регрессия",
        "kk": "Сызықтық регрессия"
      },
      "description": {
        "en": "Modeling a numeric outcome as a linear combination of input features.",
        "ru": "Моделирование числового результата линейной комбинацией признаков.",
        "kk": "Сандық нәтижені кіріс белгілерінің сызықтық комбинациясы ретінде модельдеу."
      },
      "mark": "LR",
      "aliases": [
        "ols"
      ],
      "links": [
        {
          "project": "almafare",
          "type": "planned"
        }
      ]
    },
    {
      "id": "logistic-regression",
      "branch": "ml",
      "group": "ml-models",
      "level": "advanced",
      "name": {
        "en": "Logistic Regression",
        "ru": "Логистическая регрессия",
        "kk": "Логистикалық регрессия"
      },
      "description": {
        "en": "Estimating class probabilities through a logistic link applied to model scores.",
        "ru": "Оценка вероятностей классов через логистическую функцию от оценки модели.",
        "kk": "Модель бағасына логистикалық функцияны қолданып, класс ықтималдықтарын бағалау."
      },
      "mark": "LR",
      "aliases": [],
      "links": []
    },
    {
      "id": "k-nearest-neighbors",
      "branch": "ml",
      "group": "ml-models",
      "level": "advanced",
      "name": {
        "en": "K-Nearest Neighbors",
        "ru": "Метод k ближайших соседей",
        "kk": "Ең жақын k көрші әдісі"
      },
      "description": {
        "en": "Predicting from nearby examples under a chosen distance measure.",
        "ru": "Прогнозирование по ближайшим примерам на основе выбранной меры расстояния.",
        "kk": "Таңдалған қашықтық өлшемі бойынша жақын мысалдардан болжам жасау."
      },
      "mark": "KNN",
      "aliases": [
        "knn k-nn"
      ],
      "links": []
    },
    {
      "id": "decision-trees",
      "branch": "ml",
      "group": "ml-models",
      "level": "advanced",
      "name": {
        "en": "Decision Trees",
        "ru": "Деревья решений",
        "kk": "Шешім ағаштары"
      },
      "description": {
        "en": "Predicting through successive decisions that split data into groups.",
        "ru": "Прогнозирование через последовательные решения, разбивающие данные на группы.",
        "kk": "Деректерді топтарға бөлетін бірізді шешімдер арқылы болжам жасау."
      },
      "mark": "DT",
      "aliases": [],
      "links": []
    },
    {
      "id": "random-forest",
      "branch": "ml",
      "group": "ml-models",
      "level": "advanced",
      "name": {
        "en": "Random Forest",
        "ru": "Случайный лес",
        "kk": "Кездейсоқ орман"
      },
      "description": {
        "en": "Combining predictions from multiple randomized decision trees.",
        "ru": "Объединение прогнозов нескольких рандомизированных деревьев решений.",
        "kk": "Бірнеше рандомдалған шешім ағашының болжамдарын біріктіру."
      },
      "mark": "RF",
      "aliases": [
        "rf"
      ],
      "links": [
        {
          "project": "almafare",
          "type": "planned"
        }
      ]
    },
    {
      "id": "support-vector-machines",
      "branch": "ml",
      "group": "ml-models",
      "level": "intermediate",
      "name": {
        "en": "Support Vector Machines",
        "ru": "Метод опорных векторов",
        "kk": "Тірек векторлары әдісі"
      },
      "description": {
        "en": "Learning a decision boundary or regression function using margins and support vectors.",
        "ru": "Обучение границы решения или функции регрессии на основе отступов и опорных векторов.",
        "kk": "Шекара аралығы мен тірек векторларын пайдаланып шешім шекарасын не регрессия функциясын үйрету."
      },
      "mark": "SVM",
      "aliases": [
        "svm svc"
      ],
      "links": []
    },
    {
      "id": "gradient-boosting",
      "branch": "ml",
      "group": "ml-models",
      "level": "learning",
      "name": {
        "en": "Gradient Boosting",
        "ru": "Градиентный бустинг",
        "kk": "Градиенттік бустинг"
      },
      "description": {
        "en": "Building an additive model by iteratively improving a training loss.",
        "ru": "Построение аддитивной модели через итеративное уменьшение функции потерь.",
        "kk": "Жоғалту функциясын итеративті азайту арқылы аддитивті модель құру."
      },
      "mark": "GB",
      "aliases": [],
      "links": []
    },
    {
      "id": "clustering",
      "branch": "ml",
      "group": "ml-learning",
      "level": "learning",
      "name": {
        "en": "Clustering",
        "ru": "Кластеризация",
        "kk": "Кластерлеу"
      },
      "description": {
        "en": "Grouping similar examples without predefined class labels.",
        "ru": "Группировка похожих примеров без заранее заданных классов.",
        "kk": "Сынып белгілері алдын ала берілмеген ұқсас мысалдарды топтау."
      },
      "mark": "CLU",
      "aliases": [
        "clustering"
      ],
      "links": []
    },
    {
      "id": "dimensionality-reduction",
      "branch": "ml",
      "group": "ml-learning",
      "level": "learning",
      "name": {
        "en": "Dimensionality Reduction",
        "ru": "Снижение размерности",
        "kk": "Өлшемділікті азайту"
      },
      "description": {
        "en": "Reducing the number of features while retaining useful structure in the data.",
        "ru": "Сокращение числа признаков с сохранением полезной структуры данных.",
        "kk": "Деректердің пайдалы құрылымын сақтай отырып белгілер санын қысқарту."
      },
      "mark": "DR",
      "aliases": [
        "pca"
      ],
      "links": []
    },
    {
      "id": "model-evaluation",
      "branch": "ml",
      "group": "ml-evaluation",
      "level": "learning",
      "name": {
        "en": "Model Evaluation",
        "ru": "Оценка моделей",
        "kk": "Модельді бағалау"
      },
      "description": {
        "en": "Measuring model quality on evaluation data with metrics suited to the task.",
        "ru": "Измерение качества модели на оценочных данных подходящими для задачи метриками.",
        "kk": "Модель сапасын бағалау деректерінде міндетке сай метрикалармен өлшеу."
      },
      "mark": "ME",
      "aliases": [],
      "links": [
        {
          "project": "almafare",
          "type": "planned"
        }
      ]
    },
    {
      "id": "time-series-forecasting",
      "branch": "ml",
      "group": "ml-learning",
      "level": "learning",
      "name": {
        "en": "Time Series Forecasting",
        "ru": "Прогнозирование временных рядов",
        "kk": "Уақыт қатарларын болжау"
      },
      "description": {
        "en": "Predicting future values using observations ordered in time.",
        "ru": "Прогнозирование будущих значений по наблюдениям, упорядоченным во времени.",
        "kk": "Уақытпен реттелген бақылаулар бойынша болашақ мәндерді болжау."
      },
      "mark": "TSF",
      "aliases": [
        "forecasting"
      ],
      "links": []
    },
    {
      "id": "pytorch",
      "branch": "deep",
      "group": "deep-frameworks",
      "level": "learning",
      "name": {
        "en": "PyTorch",
        "ru": "PyTorch",
        "kk": "PyTorch"
      },
      "description": {
        "en": "Deep learning framework for tensors, automatic differentiation and neural networks.",
        "ru": "Фреймворк глубокого обучения для тензоров, автоматического дифференцирования и нейросетей.",
        "kk": "Тензорлар, автоматты дифференциалдау және нейрондық желілерге арналған терең оқыту фреймворкі."
      },
      "mark": "PT",
      "aliases": [
        "torch"
      ],
      "links": [
        {
          "project": "roadsense",
          "type": "used"
        },
        {
          "project": "ghostai",
          "type": "planned"
        }
      ]
    },
    {
      "id": "tensorflow-keras",
      "branch": "deep",
      "group": "deep-frameworks",
      "level": "learning",
      "name": {
        "en": "TensorFlow & Keras",
        "ru": "TensorFlow и Keras",
        "kk": "TensorFlow және Keras"
      },
      "description": {
        "en": "Deep learning tools for defining, training and deploying neural network models.",
        "ru": "Средства глубокого обучения для создания, обучения и развёртывания нейросетевых моделей.",
        "kk": "Нейрондық желілерді құруға, оқытуға және іске қосуға арналған терең оқыту құралдары."
      },
      "mark": "TF",
      "aliases": [
        "tf keras"
      ],
      "links": [
        {
          "project": "ghostai",
          "type": "planned"
        }
      ]
    },
    {
      "id": "artificial-neural-networks",
      "branch": "deep",
      "group": "deep-networks",
      "level": "learning",
      "name": {
        "en": "Artificial Neural Networks",
        "ru": "Искусственные нейронные сети",
        "kk": "Жасанды нейрондық желілер"
      },
      "description": {
        "en": "Models composed of connected layers that learn transformations from data.",
        "ru": "Модели из связанных слоёв, которые учатся преобразованиям по данным.",
        "kk": "Деректерден түрлендірулерді үйренетін байланысқан қабаттардан тұратын модельдер."
      },
      "mark": "ANN",
      "aliases": [
        "ann"
      ],
      "links": [
        {
          "project": "ghostai",
          "type": "planned"
        }
      ]
    },
    {
      "id": "convolutional-neural-networks",
      "branch": "deep",
      "group": "deep-networks",
      "level": "planned",
      "name": {
        "en": "Convolutional Neural Networks",
        "ru": "Свёрточные нейронные сети",
        "kk": "Үйірткілі нейрондық желілер"
      },
      "description": {
        "en": "Neural networks that use convolution to learn local patterns, often in images.",
        "ru": "Нейросети, использующие свёртку для выявления локальных закономерностей, часто в изображениях.",
        "kk": "Көбіне кескіндердегі жергілікті заңдылықтарды үйрену үшін үйірткіні қолданатын нейрондық желілер."
      },
      "mark": "CNN",
      "aliases": [
        "cnn"
      ],
      "links": []
    },
    {
      "id": "recurrent-neural-networks",
      "branch": "deep",
      "group": "deep-networks",
      "level": "planned",
      "name": {
        "en": "Recurrent Neural Networks",
        "ru": "Рекуррентные нейронные сети",
        "kk": "Рекуррентті нейрондық желілер"
      },
      "description": {
        "en": "Neural networks that carry state across sequence steps.",
        "ru": "Нейросети, сохраняющие состояние между шагами последовательности.",
        "kk": "Тізбек қадамдары арасында күйді сақтайтын нейрондық желілер."
      },
      "mark": "RNN",
      "aliases": [
        "rnn"
      ],
      "links": []
    },
    {
      "id": "transformers",
      "branch": "deep",
      "group": "deep-networks",
      "level": "planned",
      "name": {
        "en": "Transformers",
        "ru": "Трансформеры",
        "kk": "Трансформерлер"
      },
      "description": {
        "en": "Neural architectures using attention to model relationships among input elements.",
        "ru": "Нейроархитектуры, использующие внимание для моделирования связей между элементами входа.",
        "kk": "Кіріс элементтерінің байланыстарын модельдеу үшін назар механизмін қолданатын нейроархитектуралар."
      },
      "mark": "TRA",
      "aliases": [
        "attention"
      ],
      "links": []
    },
    {
      "id": "neural-network-training",
      "branch": "deep",
      "group": "deep-networks",
      "level": "learning",
      "name": {
        "en": "Neural Network Training",
        "ru": "Обучение нейронных сетей",
        "kk": "Нейрондық желілерді оқыту"
      },
      "description": {
        "en": "Optimizing network parameters using data, loss functions and updated gradients.",
        "ru": "Оптимизация параметров сети по данным, функциям потерь и градиентным обновлениям.",
        "kk": "Деректер, жоғалту функциялары және градиенттік жаңартулар арқылы желі параметрлерін оңтайландыру."
      },
      "mark": "NNT",
      "aliases": [],
      "links": [
        {
          "project": "ghostai",
          "type": "planned"
        }
      ]
    },
    {
      "id": "opencv",
      "branch": "deep",
      "group": "deep-vision",
      "level": "learning",
      "name": {
        "en": "OpenCV",
        "ru": "OpenCV",
        "kk": "OpenCV"
      },
      "description": {
        "en": "Library for image processing and computer vision operations.",
        "ru": "Библиотека для обработки изображений и операций компьютерного зрения.",
        "kk": "Кескін өңдеу мен компьютерлік көру амалдарына арналған кітапхана."
      },
      "mark": "CV",
      "aliases": [
        "cv2"
      ],
      "links": [
        {
          "project": "roadsense",
          "type": "used"
        }
      ]
    },
    {
      "id": "image-classification",
      "branch": "deep",
      "group": "deep-vision",
      "level": "learning",
      "name": {
        "en": "Image Classification",
        "ru": "Классификация изображений",
        "kk": "Кескіндерді жіктеу"
      },
      "description": {
        "en": "Assigning one or more class labels to an image.",
        "ru": "Присвоение изображению одной или нескольких меток класса.",
        "kk": "Кескінге бір немесе бірнеше сынып белгісін тағайындау."
      },
      "mark": "IC",
      "aliases": [],
      "links": []
    },
    {
      "id": "object-detection",
      "branch": "deep",
      "group": "deep-vision",
      "level": "foundation",
      "name": {
        "en": "Object Detection",
        "ru": "Обнаружение объектов",
        "kk": "Нысандарды анықтау"
      },
      "description": {
        "en": "Locating objects and identifying their categories within images or video frames.",
        "ru": "Определение местоположения и категорий объектов на изображениях или кадрах видео.",
        "kk": "Кескіндерде немесе бейне кадрларында нысандардың орнын және санатын анықтау."
      },
      "mark": "OD",
      "aliases": [
        "detection"
      ],
      "links": [
        {
          "project": "roadsense",
          "type": "used"
        }
      ]
    },
    {
      "id": "reinforcement-learning",
      "branch": "deep",
      "group": "deep-agents",
      "level": "planned",
      "name": {
        "en": "Reinforcement Learning",
        "ru": "Обучение с подкреплением",
        "kk": "Нығайтпалы оқыту"
      },
      "description": {
        "en": "Learning to take actions based on rewards and interactions with an environment.",
        "ru": "Обучение выбору действий на основе наград и взаимодействия со средой.",
        "kk": "Ортасымен әрекеттесу және марапаттар арқылы әрекет таңдауды үйрену."
      },
      "mark": "RL",
      "aliases": [
        "rl"
      ],
      "links": []
    },
    {
      "id": "imitation-learning",
      "branch": "deep",
      "group": "deep-agents",
      "level": "planned",
      "name": {
        "en": "Imitation Learning",
        "ru": "Имитационное обучение",
        "kk": "Имитациялық оқыту"
      },
      "description": {
        "en": "Learning a policy from demonstrations of behavior.",
        "ru": "Вывод стратегии действий из демонстраций поведения.",
        "kk": "Әрекет көрсетілімдерінен әрекет ету стратегиясын үйрену."
      },
      "mark": "IL",
      "aliases": [
        "il"
      ],
      "links": [
        {
          "project": "ghostai",
          "type": "planned"
        }
      ]
    },
    {
      "id": "behavioral-cloning",
      "branch": "deep",
      "group": "deep-agents",
      "level": "planned",
      "name": {
        "en": "Behavioral Cloning",
        "ru": "Клонирование поведения",
        "kk": "Әрекетті клондау"
      },
      "description": {
        "en": "Training a policy with supervised learning to reproduce demonstrated actions.",
        "ru": "Обучение стратегии с учителем для воспроизведения показанных действий.",
        "kk": "Көрсетілген әрекеттерді қайталауға стратегияны мұғаліммен оқыту."
      },
      "mark": "BC",
      "aliases": [
        "bc behavioral cloning"
      ],
      "links": [
        {
          "project": "ghostai",
          "type": "planned"
        }
      ]
    },
    {
      "id": "large-language-models",
      "branch": "deep",
      "group": "deep-gen",
      "level": "intermediate",
      "name": {
        "en": "Large Language Models",
        "ru": "Большие языковые модели",
        "kk": "Үлкен тілдік модельдер"
      },
      "description": {
        "en": "Models trained on large text corpora for language generation and related tasks.",
        "ru": "Модели, обученные на больших текстовых корпусах для генерации текста и языковых задач.",
        "kk": "Мәтін генерациясы мен тілдік міндеттерге үлкен мәтін қорларында оқытылған модельдер."
      },
      "mark": "LLM",
      "aliases": [
        "llm llms"
      ],
      "links": [
        {
          "project": "portfolio",
          "type": "activity"
        }
      ]
    },
    {
      "id": "prompt-context-engineering",
      "branch": "deep",
      "group": "deep-gen",
      "level": "intermediate",
      "name": {
        "en": "Prompt & Context Engineering",
        "ru": "Инженерия промптов и контекста",
        "kk": "Промпт пен мәнмәтін инженериясы"
      },
      "description": {
        "en": "Structuring instructions and relevant context so a language model can respond effectively.",
        "ru": "Структурирование инструкций и релевантного контекста для эффективных ответов языковой модели.",
        "kk": "Тілдік модель тиімді жауап беруі үшін нұсқаулар мен өзекті мәнмәтінді құрылымдау."
      },
      "mark": "PCE",
      "aliases": [
        "prompt context"
      ],
      "links": [
        {
          "project": "portfolio",
          "type": "activity"
        }
      ]
    },
    {
      "id": "rag",
      "branch": "deep",
      "group": "deep-gen",
      "level": "learning",
      "name": {
        "en": "RAG",
        "ru": "RAG",
        "kk": "RAG"
      },
      "description": {
        "en": "Retrieval-augmented generation uses retrieved information to inform generated responses.",
        "ru": "Генерация с дополнением поиском использует найденную информацию для формирования ответа.",
        "kk": "Іздеумен толықтырылған генерация жауап құруда іздеп табылған ақпаратты пайдаланады."
      },
      "mark": "RAG",
      "aliases": [
        "retrieval augmented generation"
      ],
      "links": []
    },
    {
      "id": "git",
      "branch": "tools",
      "group": "tools-workflow",
      "level": "intermediate",
      "name": {
        "en": "Git",
        "ru": "Git",
        "kk": "Git"
      },
      "description": {
        "en": "Distributed version control for tracking and combining changes.",
        "ru": "Распределённая система контроля версий для отслеживания и объединения изменений.",
        "kk": "Өзгерістерді бақылауға және біріктіруге арналған үлестірілген нұсқа басқару жүйесі."
      },
      "mark": "GIT",
      "aliases": [
        "version control"
      ],
      "links": [
        {
          "project": "portfolio",
          "type": "activity"
        }
      ]
    },
    {
      "id": "github",
      "branch": "tools",
      "group": "tools-workflow",
      "level": "intermediate",
      "name": {
        "en": "GitHub",
        "ru": "GitHub",
        "kk": "GitHub"
      },
      "description": {
        "en": "Platform for hosting Git repositories and collaborating on changes.",
        "ru": "Платформа размещения Git-репозиториев и совместной работы над изменениями.",
        "kk": "Git репозиторийлерін орналастыруға және өзгерістермен бірлесіп жұмыс істеуге арналған платформа."
      },
      "mark": "GIT",
      "aliases": [],
      "links": [
        {
          "project": "portfolio",
          "type": "activity"
        }
      ]
    },
    {
      "id": "linux",
      "branch": "tools",
      "group": "tools-workflow",
      "level": "planned",
      "name": {
        "en": "Linux",
        "ru": "Linux",
        "kk": "Linux"
      },
      "description": {
        "en": "Operating system family used for servers, development and command-line workflows.",
        "ru": "Семейство операционных систем для серверов, разработки и работы в командной строке.",
        "kk": "Серверлерге, әзірлеуге және пәрмен жолындағы жұмысқа арналған операциялық жүйелер тобы."
      },
      "mark": "LIN",
      "aliases": [],
      "links": []
    },
    {
      "id": "command-line",
      "branch": "tools",
      "group": "tools-workflow",
      "level": "foundation",
      "name": {
        "en": "Command Line",
        "ru": "Командная строка",
        "kk": "Пәрмен жолы"
      },
      "description": {
        "en": "Text-based interaction with operating-system tools and development utilities.",
        "ru": "Текстовое взаимодействие с системными средствами и утилитами разработки.",
        "kk": "Операциялық жүйе және әзірлеу құралдарымен мәтін арқылы әрекеттесу."
      },
      "mark": "CL",
      "aliases": [
        "cli shell terminal"
      ],
      "links": []
    },
    {
      "id": "docker",
      "branch": "tools",
      "group": "tools-runtime",
      "level": "learning",
      "name": {
        "en": "Docker",
        "ru": "Docker",
        "kk": "Docker"
      },
      "description": {
        "en": "Tools for packaging and running applications in isolated containers.",
        "ru": "Средства упаковки и запуска приложений в изолированных контейнерах.",
        "kk": "Қолданбаларды оқшауланған контейнерлерге жинақтау және іске қосу құралдары."
      },
      "mark": "DOC",
      "aliases": [
        "containers"
      ],
      "links": []
    },
    {
      "id": "ci-cd",
      "branch": "tools",
      "group": "tools-runtime",
      "level": "learning",
      "name": {
        "en": "CI/CD",
        "ru": "CI/CD",
        "kk": "CI/CD"
      },
      "description": {
        "en": "Automating integration checks and repeatable software delivery workflows.",
        "ru": "Автоматизация интеграционных проверок и воспроизводимых процессов поставки ПО.",
        "kk": "Интеграциялық тексерістер мен қайталанатын бағдарламалық жеткізу үдерістерін автоматтандыру."
      },
      "mark": "CI",
      "aliases": [
        "ci cd continuous integration"
      ],
      "links": []
    },
    {
      "id": "cloud-computing",
      "branch": "tools",
      "group": "tools-runtime",
      "level": "planned",
      "name": {
        "en": "Cloud Computing",
        "ru": "Облачные вычисления",
        "kk": "Бұлттық есептеулер"
      },
      "description": {
        "en": "Using on-demand remote computing, storage and managed services.",
        "ru": "Использование удалённых вычислений, хранилищ и управляемых сервисов по запросу.",
        "kk": "Сұраныс бойынша қашықтағы есептеуді, сақтау орнын және басқарылатын сервистерді пайдалану."
      },
      "mark": "CC",
      "aliases": [
        "cloud"
      ],
      "links": []
    },
    {
      "id": "cloudflare-workers",
      "branch": "tools",
      "group": "tools-runtime",
      "level": "planned",
      "name": {
        "en": "Cloudflare Workers",
        "ru": "Cloudflare Workers",
        "kk": "Cloudflare Workers"
      },
      "description": {
        "en": "Platform for running serverless application logic on Cloudflare’s network.",
        "ru": "Платформа исполнения бессерверной прикладной логики в сети Cloudflare.",
        "kk": "Cloudflare желісінде серверсіз қолданба логикасын орындауға арналған платформа."
      },
      "mark": "CW",
      "aliases": [
        "workers"
      ],
      "links": [
        {
          "project": "portfolio",
          "type": "used"
        }
      ]
    },
    {
      "id": "api-integration",
      "branch": "tools",
      "group": "tools-integration",
      "level": "foundation",
      "name": {
        "en": "API Integration",
        "ru": "Интеграция API",
        "kk": "API интеграциясы"
      },
      "description": {
        "en": "Connecting services through documented requests, responses and error handling.",
        "ru": "Связывание сервисов через документированные запросы, ответы и обработку ошибок.",
        "kk": "Сервистерді құжатталған сұраулар, жауаптар және қате өңдеу арқылы байланыстыру."
      },
      "mark": "AI",
      "aliases": [
        "api integration"
      ],
      "links": [
        {
          "project": "portfolio",
          "type": "activity"
        }
      ]
    },
    {
      "id": "postman",
      "branch": "tools",
      "group": "tools-integration",
      "level": "intermediate",
      "name": {
        "en": "Postman",
        "ru": "Postman",
        "kk": "Postman"
      },
      "description": {
        "en": "Tool for sending, organizing and checking API requests.",
        "ru": "Инструмент для отправки, организации и проверки запросов к API.",
        "kk": "API сұрауларын жіберуге, реттеуге және тексеруге арналған құрал."
      },
      "mark": "POS",
      "aliases": [],
      "links": []
    },
    {
      "id": "mlops",
      "branch": "tools",
      "group": "tools-integration",
      "level": "planned",
      "name": {
        "en": "MLOps",
        "ru": "MLOps",
        "kk": "MLOps"
      },
      "description": {
        "en": "Practices for operating and monitoring models and ML workflows.",
        "ru": "Практики эксплуатации и мониторинга моделей и процессов ML.",
        "kk": "Модельдер мен ML үдерістерін пайдалану және бақылау тәжірибелері."
      },
      "mark": "MLO",
      "aliases": [
        "ml ops"
      ],
      "links": []
    },
    {
      "id": "path-planning",
      "branch": "autonomy",
      "group": "autonomy-navigation",
      "level": "intermediate",
      "name": {
        "en": "Path Planning",
        "ru": "Планирование пути",
        "kk": "Жолды жоспарлау"
      },
      "description": {
        "en": "Finding a feasible path from a start to a goal in a given environment.",
        "ru": "Поиск допустимого пути от старта до цели в заданной среде.",
        "kk": "Берілген ортада бастау нүктесінен мақсатқа жарамды жолды табу."
      },
      "mark": "A*",
      "aliases": [
        "pathfinding a star a*"
      ],
      "links": [
        {
          "project": "portfolio",
          "type": "activity"
        }
      ]
    },
    {
      "id": "motion-planning",
      "branch": "autonomy",
      "group": "autonomy-navigation",
      "level": "planned",
      "name": {
        "en": "Motion Planning",
        "ru": "Планирование движения",
        "kk": "Қозғалысты жоспарлау"
      },
      "description": {
        "en": "Planning trajectories that account for motion constraints and environment limits.",
        "ru": "Планирование траекторий с учётом ограничений движения и окружающей среды.",
        "kk": "Қозғалыс пен орта шектеулерін ескеретін траекторияларды жоспарлау."
      },
      "mark": "MP",
      "aliases": [],
      "links": []
    },
    {
      "id": "obstacle-avoidance",
      "branch": "autonomy",
      "group": "autonomy-navigation",
      "level": "learning",
      "name": {
        "en": "Obstacle Avoidance",
        "ru": "Обход препятствий",
        "kk": "Кедергілерден айналып өту"
      },
      "description": {
        "en": "Detecting and maneuvering around obstacles during navigation.",
        "ru": "Обнаружение препятствий и маневрирование вокруг них при навигации.",
        "kk": "Навигация кезінде кедергілерді анықтау және оларды айналып өту."
      },
      "mark": "OA",
      "aliases": [],
      "links": []
    },
    {
      "id": "environmental-perception",
      "branch": "autonomy",
      "group": "autonomy-perception",
      "level": "planned",
      "name": {
        "en": "Environmental Perception",
        "ru": "Восприятие среды",
        "kk": "Ортаны қабылдау"
      },
      "description": {
        "en": "Interpreting sensor observations to understand a system’s surroundings.",
        "ru": "Интерпретация наблюдений датчиков для понимания окружения системы.",
        "kk": "Жүйенің айналасын түсіну үшін датчик бақылауларын түсіндіру."
      },
      "mark": "EP",
      "aliases": [],
      "links": []
    },
    {
      "id": "sensor-fusion",
      "branch": "autonomy",
      "group": "autonomy-perception",
      "level": "planned",
      "name": {
        "en": "Sensor Fusion",
        "ru": "Слияние данных датчиков",
        "kk": "Датчик деректерін біріктіру"
      },
      "description": {
        "en": "Combining measurements from multiple sensors to improve estimates.",
        "ru": "Объединение измерений нескольких датчиков для улучшения оценок.",
        "kk": "Бағалауларды жақсарту үшін бірнеше датчик өлшемдерін біріктіру."
      },
      "mark": "SF",
      "aliases": [],
      "links": []
    },
    {
      "id": "localization-mapping",
      "branch": "autonomy",
      "group": "autonomy-perception",
      "level": "learning",
      "name": {
        "en": "Localization & Mapping",
        "ru": "Локализация и картографирование",
        "kk": "Орнын анықтау және карта жасау"
      },
      "description": {
        "en": "Estimating position and building representations of an environment.",
        "ru": "Оценка положения и построение представлений об окружающей среде.",
        "kk": "Орналасуды бағалау және ортаның көрінісін құру."
      },
      "mark": "LM",
      "aliases": [],
      "links": []
    },
    {
      "id": "slam",
      "branch": "autonomy",
      "group": "autonomy-perception",
      "level": "planned",
      "name": {
        "en": "SLAM",
        "ru": "SLAM",
        "kk": "SLAM"
      },
      "description": {
        "en": "Simultaneous localization and mapping estimates a platform’s pose while building a map.",
        "ru": "Одновременная локализация и картографирование оценивают положение платформы во время построения карты.",
        "kk": "Бірмезгілде локализациялау және карта жасау картаны құру барысында платформаның қалпын бағалайды."
      },
      "mark": "SLAM",
      "aliases": [
        "simultaneous localization mapping"
      ],
      "links": []
    },
    {
      "id": "control-systems",
      "branch": "autonomy",
      "group": "autonomy-platforms",
      "level": "planned",
      "name": {
        "en": "Control Systems",
        "ru": "Системы управления",
        "kk": "Басқару жүйелері"
      },
      "description": {
        "en": "Using feedback and control laws to guide system behavior toward a reference.",
        "ru": "Управление поведением системы по заданию с помощью обратной связи и законов управления.",
        "kk": "Кері байланыс пен басқару заңдары арқылы жүйе әрекетін берілген күйге бағыттау."
      },
      "mark": "CS",
      "aliases": [],
      "links": []
    },
    {
      "id": "robotics",
      "branch": "autonomy",
      "group": "autonomy-platforms",
      "level": "planned",
      "name": {
        "en": "Robotics",
        "ru": "Робототехника",
        "kk": "Робототехника"
      },
      "description": {
        "en": "Designing robots by combining sensing, computation and actuation.",
        "ru": "Проектирование роботов с объединением датчиков, вычислений и исполнительных механизмов.",
        "kk": "Сезу, есептеу және әрекет жасау құралдарын біріктіріп роботтарды жобалау."
      },
      "mark": "ROB",
      "aliases": [],
      "links": []
    },
    {
      "id": "ros-2",
      "branch": "autonomy",
      "group": "autonomy-platforms",
      "level": "planned",
      "name": {
        "en": "ROS 2",
        "ru": "ROS 2",
        "kk": "ROS 2"
      },
      "description": {
        "en": "Middleware and tools for composing distributed robotics software.",
        "ru": "Промежуточное ПО и инструменты сборки распределённых робототехнических систем.",
        "kk": "Үлестірілген робототехникалық бағдарламаларды біріктіруге арналған аралық орта мен құралдар."
      },
      "mark": "ROS",
      "aliases": [
        "ros ros2 robot operating system"
      ],
      "links": []
    },
    {
      "id": "autonomous-driving",
      "branch": "autonomy",
      "group": "autonomy-platforms",
      "level": "planned",
      "name": {
        "en": "Autonomous Driving",
        "ru": "Автономное вождение",
        "kk": "Автономды жүргізу"
      },
      "description": {
        "en": "Integrating perception, planning and control for automated vehicle behavior.",
        "ru": "Интеграция восприятия, планирования и управления для автоматизации движения транспорта.",
        "kk": "Көлік қозғалысын автоматтандыру үшін қабылдау, жоспарлау және басқаруды біріктіру."
      },
      "mark": "AD",
      "aliases": [
        "self driving"
      ],
      "links": []
    }
  ]
};

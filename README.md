# Todo Widget

Компактный desktop-виджет для ведения ежедневного списка задач (Windows).

## Назначение проекта

**Todo Widget** предназначен для быстрого планирования и отслеживания задач на текущий день без лишних настроек, аккаунтов и облачной синхронизации. Приложение работает локально, быстро запускается и хранит все данные в собственной базе SQLite на устройстве пользователя.

### Основные возможности (MVP)
- Просмотр списка задач на текущий день.
- Добавление новых задач.
- Отметка задач как выполненных / невыполненных.
- Удаление задач.
- Локальное сохранение данных в SQLite с автоматическим применением миграций при старте.

---

## Используемые технологии

- **Desktop-оболочка и нативный слой:** [Tauri v2](https://v2.tauri.app/) (Rust, edition 2024)
- **Frontend:** React 19, TypeScript, Vite 8
- **База данных:** локальная SQLite через `tauri-plugin-sql` (`@tauri-apps/plugin-sql`)
- **Стилизация:** CSS

---

## Архитектура проекта

Приложение построено по разделённой по слоям структуре: UI-компоненты не работают с базой данных напрямую, а взаимодействуют через хук состояния и сервисный слой.

```text
TodoWidget/
├── src/
│   ├── models/
│   │   └── Task.ts                  # Интерфейс и модель задачи
│   ├── database/
│   │   ├── database.ts              # Подключение к SQLite и запуск миграций
│   │   └── migrations/
│   │       └── 001_initial.ts       # Начальная схема БД (таблица tasks и индекс)
│   ├── services/
│   │   └── taskService.ts           # CRUD-операции с SQLite и маппинг строк
│   ├── hooks/
│   │   └── useTasks.ts              # Состояние списка задач, загрузка и обработка ошибок
│   ├── components/
│   │   ├── Header.tsx               # Заголовок и текущая дата
│   │   ├── TaskInput.tsx            # Поле ввода новой задачи
│   │   ├── TaskList.tsx             # Список задач и пустое состояние
│   │   └── TaskItem.tsx             # Элемент списка (чекбокс, текст, удаление)
│   ├── App.tsx                      # Корневой компонент приложения
│   ├── App.css                      # Стили интерфейса
│   └── main.tsx                     # Точка входа React
└── src-tauri/
    ├── src/
    │   └── lib.rs                   # Регистрация плагинов Tauri (sql, opener)
    ├── capabilities/
    │   └── default.json             # Разрешения (включая sql:default и sql:allow-execute)
    ├── Cargo.toml                   # Rust-зависимости и настройки релизной сборки
    └── tauri.conf.json              # Конфигурация окна, идентификатора и бандла
```

### Поток данных
1. При старте `useTasks` запрашивает задачи за текущую дату через `taskService.getTasksByDate(...)`.
2. `taskService` обращается к `getDatabase()`, который открывает `sqlite:todo-widget.db` и при необходимости применяет неприменённые миграции из `schema_migrations`.
3. Действия пользователя (`addTask`, `toggleTask`, `deleteTask`) выполняются асинхронно через `taskService`, после чего обновляют состояние React.

### Хранение базы данных
На Windows файл базы данных создаётся в каталоге данных приложения:
```text
%APPDATA%\com.todowidget.app\todo-widget.db
```

---

## Инструкция по запуску и сборке

### Требования
- [Node.js](https://nodejs.org/) (с `npm`)
- [Rust и Cargo](https://www.rust-lang.org/tools/install)
- Системные зависимости Tauri для Windows (Microsoft Edge WebView2 и Visual Studio C++ Build Tools)

### Установка зависимостей
```powershell
npm install
```

### Запуск в режиме разработки
> **Важно:** запускать нужно именно через Tauri, а не `npm run dev` в браузере, так как плагин SQLite работает только внутри нативного окна Tauri.

```powershell
npm run tauri dev
```

### Проверка типов TypeScript
```powershell
npx tsc --noEmit
```

### Релизная сборка и установщик
```powershell
npm run tauri build
```
После сборки:
- исполняемый файл: `src-tauri/target/release/todo-widget.exe`
- установочные пакеты для Windows (`.msi` и `-setup.exe`): `src-tauri/target/release/bundle/`

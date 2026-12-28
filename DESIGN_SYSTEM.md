# уДОБРен — design system

Source of truth: `tokens.css` для цветов и геометрии, `typography.css` для типографики (в ChatGPT Sites — внутри `dist/`). The Paper page **UI Kit · уДОБРен** documents the foundations, component states, product patterns and illustration palette.

## Color
- `color-ds-ink`: text; `color-ds-white`: surface / inverse text.
- `color-ds-blue`: primary action; `color-ds-blue-hover`: hover; `color-ds-blue-soft`: secondary surface.
- `color-ds-lime`: reward / completed action; `color-ds-lime-soft`: quiet positive surface; `color-ds-peach`: pending; `color-ds-green`: progress.
- `color-ds-page`, `color-ds-line`, `color-ds-disabled`: neutral roles. Error has its own token.
- Use `color-art-*` exclusively for illustrations. The original SVG artwork retains its original fills and strokes.

## Typography — Paper 26.12.2026, уточнение 28.12.2026

[Макет Paper](https://app.paper.design/file/01MAEH4PS8A2QBA3YB4AXM4B1D/Pc6/cJ3L). Источник кода: [typography.css](typography.css). Все роли используют Inter, system-ui.

| Роль | CSS-класс | Размер / строка, px | Вес | Трекинг |
|---|---|---:|---:|---:|
| Главный экран | `ds-type-hero` | 64 / 77 | 700 | -0.045em |
| Заголовок страницы | `ds-type-page` | 48 / 58 | 700 | -0.045em |
| Заголовок раздела | `ds-type-section` | 32 / 40 | 700 | -0.045em |
| Название карточки | `ds-type-card` | 24 / 29 | 600 | -0.02em |
| Подзаголовок | `ds-type-subtitle` | 20 / 24 | 600 | -0.02em |
| Основной текст | `ds-type-body` | 24 / 32 | 400 | -0.02em |
| Кнопки, навигация, подписи полей | `ds-type-control` | 20 / 24 | 400 | -0.02em |
| Метаданные | `ds-type-metadata` | 18 / 24 | 400 | -0.02em |

Восемь семантических ролей, восемь уникальных комбинаций. Вес существующего control изменён с 600 на 400 по согласованию 28.12.2026; subtitle остаётся 600. Размеры шкалы, интерлиньяжи и трекинг сохранены. Новые стили не вводятся.

- `card` используется для настоящего заголовка карточки, а не для строки списка. Названия услуг и заявок внутри виджетов, каталога и списка заявок используют `body` (24/32, 400).
- `control` — навигация, категории, фильтры, подписи избранного и кнопки; при наследовании нового веса все эти элементы становятся регулярными.
- В инструкции «Зачем тебе Добрый сад?» заголовок — `section`, подзаголовки — `subtitle`, короткие описания — `metadata` (18/24, 400).

Для HTML используйте класс, например `class="ds-type-card"`. Для существующих компонентов — `font:var(--type-ds-card-font); letter-spacing:var(--type-ds-card-tracking);`. Не задавайте локальные размеры, вес, интерлиньяж или трекинг. Иконки-глифы и текст оригинальных иллюстраций не являются интерфейсными текстовыми ролями; их оформление сохранено. Исходное масштабирование главной страницы и экранов .frame сохранено.

## Components and states
Primary, secondary, outline, text and accent actions; states: default, hover, focus, active, disabled. Statuses communicate meaning through text as well as color. Keep geometry and application behavior unchanged during the token migration.

## Migration
Existing legacy aliases point to canonical colors. Decorative SVGs and absolute layout coordinates are unchanged. Existing radius and spacing exceptions are retained pending visual review.

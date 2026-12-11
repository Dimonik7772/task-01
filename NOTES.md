# Notes

## Feature 1

### Prompt

````text
Створюю сторінку каталог з картками покемонів. На картках має знаходитись nazwa, сила природного дару, розмір, предмети,
тип природнього дару photo, Pokemon. Документацію візьми. З https://pokeapi.co/v2 

stack React, Tailwind и
TypeScript. Готово, коли на сторінці є 20 карток з зі всім переліченим, що зверху. Коли дані завантажуються, видно
індикатор loader.

Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 1» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.
````

### Plan changes

None

### Plan

#### Feature 1: Pokémon catalog

##### Context

The project is a bare Vite + React 19 + Tailwind 4 + TypeScript skeleton (`src/App.tsx` shows only a heading). The task: a catalog page with 20 Pokémon cards, data from https://pokeapi.co/api/v2. A loader must show while data loads.

Each card shows: name, base stats ("strength"), size (height + weight), held items, types, photo.

##### Decisions (from your answers)

- Strength = base stats (HP, attack, defense, special-attack, special-defense, speed).
- Type = `types` of the Pokémon.
- Size = height + weight. Items = `held_items`; show "—" when empty (many early Pokémon have none).
- Fetch the list, then 20 detail requests in parallel. Names in English as the API gives them.
- UI text in English (the existing UI text is English). No new dependencies.

##### Steps

1. `src/types.ts`: TypeScript types for the used part of the API response (name, sprites, stats, types, height, weight, held_items).
2. `src/api/pokemon.ts`: `fetchPokemons(limit = 20)`:
   - `GET /pokemon?limit=20`, then `Promise.all` over `GET /pokemon/{name}`.
   - Throw on non-OK response.
   - Map the response to a small `Pokemon` view model. Photo = `sprites.other["official-artwork"].front_default`, fall back to `sprites.front_default`.
   - Convert height (dm → m) and weight (hg → kg).
3. `src/hooks/usePokemons.ts`: hook with `{ pokemons, loading, error }`. Use an abort flag on cleanup so StrictMode does not cause a state update after unmount.
4. `src/components/Loader.tsx`: Tailwind spinner with `role="status"` and an accessible label.
5. `src/components/PokemonCard.tsx`: card with image, name, type badges, size, stats (label + number + small bar), held items.
6. `src/App.tsx`: page header, then Loader while `loading`, an error message when `error`, otherwise a responsive grid (1/2/3/4 columns) of 20 `PokemonCard`.
7. Error state: simple message so a failed request does not leave a blank page.

Critical files: `src/App.tsx` (edit), new files above. `src/main.tsx`, `src/index.css` stay unchanged.

##### Verification

1. `npm run lint` and `npm run build` (type check + build).
2. `npm run dev`, open in Chrome with the browser tools.
3. Check: loader is visible during loading (use network throttling or a screenshot early); then exactly 20 cards, each with name, stats, size, items, types, photo.
4. Read console messages and network requests. Report errors, if any.
5. Report what I checked, what I saw, and what I did not check (for example, real slow-network look, other browsers, mobile widths if not tested).

##### After approval (before any code)

Add a "Feature 1" section to `NOTES.md` with the subsections Prompt (original prompt, unchanged), Plan changes (in Ukrainian, or None) and Plan (this plan, headings lowered by three levels). No commit unless you ask.

### Code review

`/code-review` знайшов 4 зауваження (усі рівня nit, помилок у поточній роботі застосунку немає):

1. `src/hooks/usePokemons.ts:10` — ефект не повертає `loading` у `true` і не очищає `error`, коли змінюється `limit`; гілка успіху не перевіряє `controller.signal.aborted`. Зараз `limit` постійний (20). Рішення: виправлено за вашим проханням. `loading` і `error` тепер виводяться з результату, прив'язаного до `limit` (старий результат вважається застарілим, поки не прийде новий), а гілки `then` і `catch` перевіряють `controller.signal.aborted`. Прямий `setLoading(true)` в ефекті я не залишив, бо lint видає на нього попередження `react(set-state-in-effect)`.
2. `src/components/PokemonCard.tsx:47` — смужка стату була голим `<div>` усередині групи `<dl>`, що є невалідним HTML. Рішення: виправлено (число і смужка тепер усередині `<dd>`).
3. `src/api/pokemon.ts:36` — якщо один із 20 деталізованих запитів падає, `Promise.all` відхиляється і користувач бачить лише помилку з сирим URL. Рішення: виправлено за вашим проханням. Використано `Promise.allSettled`: картки, що завантажились, показуються, навіть якщо частина запитів упала. Помилка показується, лише коли не завантажилась жодна картка (або впав запит списку). Текст помилки більше не містить URL.
4. `src/components/PokemonCard.tsx:41` — назви предметів і статів показувались як slug-и (`oran-berry`, `special-attack`). Рішення: виправлено (дефіси замінюються пробілами через `formatName`).

Ви написали «Виправ баги. Ті, що ти сказав». Я прочитав це як пункти 2 і 4, які я радив виправити. Пізніше ви попросили виправити ще й пункти 1 і 3, а також замінити текст про них у цьому розділі.

Другий `/code-review` (після виправлень) не знайшов помилок у коді, лише 5 зауважень рівня nit:

1. `src/api/pokemon.ts:41` — картки, що не завантажились, мовчки губляться. Рішення: ви вибрали виправити; тепер `fetchPokemons` повертає `failedCount`, а сторінка показує «N Pokémon failed to load.».
2. `src/hooks/usePokemons.ts:14` — немає повтору після помилки. Рішення: ви попросили додати кнопку Retry; вона є і при повній помилці, і при частковій.
3. `src/components/PokemonCard.tsx:59` — смужка стату без семантики, 255 без пояснення. Рішення: ви вибрали виправити; додано `aria-hidden="true"` і коментар до `MAX_STAT`.
4. `NOTES.md:62` — нові розділи написані українською, а глобальне правило каже англійською. Рішення: не змінювали, бо ви явно просили писати ці розділи українською.
5. `src/components/PokemonCard.tsx:44` — «—» у предметах для більшості карток. Рішення: код не змінювали, це рішення прийняте в плані.

### After review

- Виправити зауваження з рев'ю, які я назвав («Виправ баги. Ті, що ти сказав»). Зроблено для пунктів 2 і 4.
- Виправити пункти 1 і 3 і замінити текст про них у NOTES.md. Зроблено.
- Після другого рев'ю: виправити пункти 1 і 3 другого рев'ю і додати кнопку Retry. Зроблено.
- Пояснити щось під час рев'ю ви не просили.

### Browser check

Перший прохід (до виправлень рев'ю):

- Відкрив `http://localhost:5173/` і зробив скріншот: побачив заголовок і картки з назвою, типами, розміром, предметами і статами; зображення на скріншоті ще були порожні.
- Порахував елементи через JavaScript: 20 карток, 20 `<img>`, завантажено 8 (решта ще не завантажена через `loading="lazy"`).
- Прочитав консоль: лише повідомлення Vite і React DevTools, помилок немає.
- Прочитав мережеві запити: нічого не знайшов, бо відстеження почалось після завантаження сторінки.
- Прокрутив сторінку вниз і зачекав: завантажено 16 із 20 зображень, жодного зламаного; на скріншоті внизу видно Rattata і Raticate з фото, типом, розміром, предметами і статами.
- Завантажив застосунок в `iframe` із затримкою кожного `fetch` на 4 с: під час затримки видно loader «Loading Pokémon...» і 0 карток.
- Після закінчення затримки loader зник і з'явилось 20 карток.
- Прокрутив кожне зображення в область видимості: завантажено 20 із 20.
- Прочитав консоль на `error|warn|fail`: повідомлень немає.

Другий прохід (після виправлень пунктів 2 і 4):

- Перезавантажив `http://localhost:5173/` і порахував через JavaScript: 20 карток, 0 дочірніх елементів `<dl>`-груп, окрім `<dt>`/`<dd>`, 0 карток із текстом `special-` або `-berry`.
- Прочитав текст картки Raticate: предмети «Oran Berry, Sitrus Berry, Chilan Berry», стати «Special Attack», «Special Defense».
- Зробив скріншот: картки виглядають як і раніше, фото завантажені.

Не перевіряв: клік і введення тексту (їх на сторінці немає), стан помилки, реальну повільну мережу, інші браузери і ширини вікна. Консоль у другому проході не читав.

Третій прохід (після виправлень пунктів 1 і 3):

- Перезавантажив `http://localhost:5173/` і порахував картки через JavaScript: 20.
- Завантажив застосунок в `iframe`, де `fetch` для `/pokemon/pidgey` повертає статус 500: побачив 19 карток, loader і повідомлення про помилку відсутні.
- Завантажив застосунок в `iframe`, де всі запити `/pokemon/{name}` повертають статус 429: побачив 0 карток і повідомлення «Failed to load Pokémon: Request failed with status 429» (без URL).
- Прочитав консоль, фільтр лише помилки: помилок немає.
- Не перевіряв зміну `limit` у браузері (у застосунку `limit` постійний), тож цю гілку хука перевірено лише lint, збіркою і читанням коду.

Четвертий прохід (після виправлень другого рев'ю і кнопки Retry):

- Перезавантажив `http://localhost:5173/` і порахував через JavaScript: 20 карток, кнопки Retry немає, 120 смужок стату з `aria-hidden="true"`.
- Завантажив застосунок в `iframe`, де `fetch` для `/pokemon/pidgey` повертає 500: побачив 19 карток, повідомлення «1 Pokémon failed to load.» і кнопку Retry.
- Клікнув Retry в цьому `iframe` (після того, як підміну `fetch` вимкнув): через 3,8 с було 20 карток, повідомлення і кнопки немає.
- Завантажив застосунок в `iframe`, де всі запити `/pokemon/{name}` повертають 500: побачив 0 карток, «Failed to load Pokémon: Request failed with status 500» і кнопку Retry.
- Клікнув Retry в цьому `iframe` (підміну вимкнув): через 3,8 с було 20 карток.
- Loader одразу після кліку Retry не побачив (через 0,3 с його вже не було): ймовірно, відповіді прийшли швидше, але це гіпотеза.
- Прочитав консоль, фільтр лише помилки: помилок немає.

## Feature 2

### Prompt

````text
Dodaj nad katalogom pole пошуку за іменем. Якщо пошук іде через API, використовуй Use Pokemon, the file use Pokemons.ts. Коли нічого не знайдено, сторінка показує повідомлення про це. Готово, коли вписуємо ім'я і показує нам результат. Якщо імені немає, показуємо повідомлення про помилку. 

Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 2» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.
````

### Plan changes

None

### Plan

#### Feature 2: Search Pokémon by name

##### Context
The catalog (Feature 1) shows 20 cards from PokeAPI. The user wants a search field above the catalog. Typing a name and submitting must show that Pokémon. An empty name shows an input error. An unknown name shows a "nothing found" message.

##### Decisions
- Search goes through the API: `GET https://pokeapi.co/api/v2/pokemon/{name}`. It finds any Pokémon, not only the 20 shown.
- New hook `usePokemon` in new file `src/hooks/usePokemon.ts`. The existing `usePokemons.ts` is not changed.
- Search starts on the Search button or Enter. No debounce.
- Two messages: empty input gives "Enter a Pokémon name"; 404 gives "Nothing found for "<name>"". Other failures (network, 5xx) give a separate error with Retry.
- Name is trimmed and lowercased before the request.
- UI text is English, as in the existing UI.
- While a search result is shown, the grid of 20 is hidden. A "Clear" action returns to the catalog.
- No new dependencies. No test framework exists in the project, so no tests are added.

##### Steps
1. `src/api/pokemon.ts`: add `fetchPokemonByName(name, signal)`. Reuse `getJson` and `toPokemon`. Return `null` on HTTP 404. Throw on other errors. (Check how `getJson` reports status before editing.)
2. `src/hooks/usePokemon.ts`: hook with state `{ pokemon, notFound, loading, error }`, `search(name)` and `clear()`. Use `AbortController` and cancel the old request on a new search, as `usePokemons.ts` does.
3. `src/components/SearchBar.tsx`: form with a labelled input, Search button and Clear button. Empty value shows the input error (`role="alert"`) and sends no request.
4. `src/App.tsx`: render `SearchBar` above the grid. When a search is active, show `Loader`, the single `PokemonCard`, the "Nothing found" message, or the error with Retry. Otherwise show the existing catalog.
5. Use Tailwind classes that match the existing slate/yellow style.

##### Verification
1. `npm run lint` and `npm run build`.
2. `npm run dev`, then check in Chrome:
   - Search `pikachu`: one card shows.
   - Search `PIKACHU ` (case, spaces): same result.
   - Search `xyz123`: "Nothing found" message.
   - Empty or spaces only: input error, no network request.
   - Clear: catalog of 20 returns.
   - Fast repeated searches: only the last result shows.
   - Offline: error with Retry.
3. Read the browser console and network. Report errors, what was checked, what was seen and what was not checked.

##### After approval
Before code: add `## Feature 2` to `NOTES.md` with `### Prompt` (the original prompt, unchanged), `### Plan changes` (Ukrainian list of changes asked, or "None") and `### Plan` (this plan, headings lowered by three levels).

### Code review

`/code-review` дав 4 зауваження рівня nit, критичних помилок немає. Два прогони описали їх трохи різними словами; нижче вони об'єднані. Рішення — ваші.

1. `SearchBar.tsx:15`, `App.tsx:29`: порожній submit під час активного пошуку показує помилку «Enter a Pokémon name», але стара картка або «Nothing found» лишаються на екрані. Рішення: виправити (викликати `onClear` при порожньому submit).
2. `usePokemon.ts:38`: імена з пробілами чи крапкою («Mr Mime», «Mr. Mime») дають 404, бо API чекає `mr-mime`. Рішення: виправити (прибирати `.` і `'`, пробіли замінювати на `-`).
3. `SearchBar.tsx:46`: у поля є `aria-invalid`, але немає `aria-describedby` на текст помилки; помилка також не зникає, поки користувач друкує. Рішення: виправити (скидати помилку в `onChange`, додати `aria-describedby`).
4. `usePokemon.ts:38`: повторний Enter з тим самим іменем перезапускає запит, і loader блимає. Рішення: не було. Не виправлено.
5. `pokemon.ts:56`: `fetchPokemonByName` дублює логіку `fetch` замість `getJson`, хоча план казав використати `getJson`. Рішення: варіант 1 — додати в `getJson` клас `HttpError` зі статусом; `fetchPokemonByName` ловить 404 і повертає `null`.

### After review

1. Пояснити, що означає зауваження про `fetchPokemonByName` (пункт 5). Пояснення дано.
2. Виправити пункти 1–3 з рев'ю. Ви написали «пункт 1.3»; я прочитав це як пункти 1–3 (рішення Claude, не підтверджене вами).
3. Зробити `HttpError` у `getJson` (варіант 1 для пункту 5).

### Browser check

Перший прохід (до виправлень рев'ю):

- Відкрив каталог на `localhost:5199`: побачив заголовок, поле пошуку з кнопкою Search і картки (Bulbasaur, Ivysaur, ...).
- Клікнув Search з порожнім полем: побачив червоне «Enter a Pokémon name», каталог не змінився.
- Ввів `PIKACHU ` (великі літери, пробіл у кінці) і натиснув Enter: побачив одну картку Pikachu, з'явилась кнопка Clear.
- Ввів `xyz123` і натиснув Enter: спочатку побачив loader, потім «Nothing found for "xyz123"».
- Клікнув Clear: побачив каталог з картками, поле порожнє.
- Прочитав консоль: помилок немає, лише повідомлення Vite і React DevTools.

Другий прохід (після виправлень рев'ю):

- Ввів `pikachu`, натиснув Enter, потім стер текст і натиснув Enter: побачив «Enter a Pokémon name» і каталог, стара картка зникла.
- Ввів `Mr`: червона помилка зникла.
- Дописав `. Mime` і натиснув Enter: побачив картку Mr-Mime.
- Ввів `xyz123` і натиснув Enter: побачив «Nothing found for "xyz123"» (404 працює після зміни `getJson`).
- Прочитав консоль (тільки помилки): помилок немає.

Не перевірялось:

- Мережеві запити: `read_network_requests` нічого не показав, бо трекінг почався пізно.
- Скрипт `javascript_tool` для підрахунку карток був заблокований.
- Швидкі повторні пошуки, офлайн-режим і Retry, вузький екран.
- `aria-describedby` перевірено лише за кодом, не скрінрідером.

## Feature 3

### Prompt

````text
Додай перемикач світлої і темної теми. Вибрана тема зберігається після перезавантаження сторінки. Готово, коли перемикач перемикає зі світлої теми на темну. У світлій темі мають бути світлі тони, а у темній мають бути переважно чорний. Перевір результат у браузері, покажи, що перевірив, що побачив і чого не перевірив. Якщо в консолі є помилки, наведи їх. Перед началом спитай мене про все, що не розумієш, і все, що вирішив би сам. 

Після затвердження плану спершу створи в NOTES.md розділ «Feature 3» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.
````

### Plan changes

None

### Plan

#### Feature 3: Light / dark theme toggle

##### Context
The app is dark only. All components use fixed `slate-*` classes (`App.tsx`, `PokemonCard.tsx`, `SearchBar.tsx`, `Loader.tsx`). The user wants a toggle between a light theme and a dark theme. The chosen theme must survive a page reload. Light theme: light tones. Dark theme: mostly black. Done when the toggle switches from light to dark.

##### Decisions (from your answers)
- First visit (nothing saved): follow the OS setting (`prefers-color-scheme`). After the user clicks the toggle, the saved choice wins.
- Toggle: top right corner of the page, next to the title. Icon button (sun / moon) with an accessible name ("Switch to dark theme" / "Switch to light theme"). Inline SVG, no new dependency.
- Tailwind 4 approach: `@custom-variant dark` bound to a `.dark` class on `<html>`. Components keep light classes and add `dark:` classes.
- Storage: `localStorage` key `theme`, values `light` | `dark`. Access is wrapped in try/catch (storage can be blocked).
- Dark palette: mostly black (`bg-black` page, `neutral-900` cards, `neutral-800` inner blocks). Light palette: `slate-50` page, `white` cards, `slate-100` inner blocks. Yellow accent stays in both.
- UI text is English, as in the existing UI. No new dependencies. No test framework exists, so no tests are added.

##### Steps
1. `src/index.css`: add `@custom-variant dark (&:where(.dark, .dark *));` after the Tailwind import.
2. `index.html`: add a small inline script in `<head>`. It reads `localStorage.theme` (or the OS setting) and sets the `dark` class on `<html>` before first paint. This avoids a flash of the wrong theme.
3. `src/hooks/useTheme.ts` (new): returns `{ theme, toggle }`. Initial value is read from the `dark` class on `<html>` (set by step 2). `toggle` flips the class and saves to `localStorage`.
4. `src/components/ThemeToggle.tsx` (new): button with sun / moon SVG, `aria-label`, focus ring.
5. Restyle with light base + `dark:` variants:
   - `App.tsx`: page bg, title, message colors (amber/red need a darker shade in light theme for contrast), `RetryButton`; mount `ThemeToggle` top right.
   - `PokemonCard.tsx`: card, image box, text, stat bars.
   - `SearchBar.tsx`: input, Clear button, error text.
   - `Loader.tsx`: spinner border and text.
6. Add `color-scheme` (light / dark) in CSS so native controls and scrollbar match.

##### Verification
1. `npm run lint` and `npm run build`.
2. `npm run dev`, then check in Chrome:
   - Toggle click: light changes to dark and back. Page is light-toned in light, mostly black in dark.
   - Reload in each theme: the theme stays, with no flash.
   - Clear `localStorage.theme`, emulate `prefers-color-scheme: dark`: first visit is dark.
   - Check all states in both themes: catalog, loader, search result, "Nothing found", input error, error with Retry.
   - Check text contrast on cards, stats and messages.
3. Read the browser console. Report errors, what was checked, what was seen and what was not checked.

##### After approval
Before code: add `## Feature 3` to `NOTES.md` with `### Prompt` (the original prompt, unchanged), `### Plan changes` (Ukrainian list of changes asked, or "None") and `### Plan` (this plan, headings lowered by three levels).

### Code review

`/code-review` знайшов 2 важливі зауваження і 4 дрібні. Критичних помилок немає. Рішення — ваші: ви попросили виправити пункти 1–4. Щодо пунктів 5 і 6 ви рішення не давали, вони не виправлені.

1. `App.tsx:26` (важливе): на вузькому екрані (320–360 px) кнопка теми, що стоїть абсолютно, може накрити заголовок. Рішення: виправити (заголовку додано `px-12`).
2. `SearchBar.tsx:50` (важливе): слабкий контраст рамки поля пошуку в обох темах, слабке кільце фокуса на світлому фоні. Рішення: виправити (темніша рамка, кільце `slate-900` у світлій темі).
3. `ThemeToggle.tsx:12` (дрібне): жовте кільце фокуса майже не видно у світлій темі. Рішення: виправити (`slate-900` у світлій темі, жовте у темній).
4. `PokemonCard.tsx:12` (дрібне): біла картка на майже білому фоні без рамки. Рішення: виправити (рамка `slate-200` у світлій темі).
5. `useTheme.ts:11` (дрібне): стан теми не синхронізується між вкладками і зі зміною ОС. Рішення: не було. Не виправлено.
6. `SearchBar.tsx:50` (дрібне): порядок класів у рядку відрізняється від інших компонентів. Рішення: не було. Не виправлено.

### After review

1. Виправити пункти 1–4 з рев'ю.

Пояснень ви не просили.

### Browser check

Перший прохід (до виправлень рев'ю):

- Відкрив `localhost:5199` при темній ОС і порожньому `localStorage`: побачив темну сторінку (фон `rgb(0,0,0)`) і 20 карток.
- Клікнув кнопку теми: побачив світлу сторінку з білими картками, у `localStorage` стало `light`, підпис кнопки «Switch to dark theme».
- Перезавантажив сторінку: тема лишилась світлою, хоча ОС темна.
- Ввів `xyz123` і натиснув Enter у світлій темі: побачив «Nothing found for "xyz123"», текст читається.
- Клікнув кнопку теми: побачив чорну сторінку з тим самим повідомленням.
- Прочитав консоль: помилок немає, лише повідомлення Vite і React DevTools.
- Перемкнув на темну тему через `click()` у JS і перезавантажив: тема лишилась темною, у `localStorage` `dark`.

Другий прохід (після виправлень рев'ю):

- Обмежив ширину `<main>` до 320 px через JS: рядки заголовка в межах x 80–239, кнопка починається з x 264, накладання немає.
- Клікнув кнопку теми і сфокусував її (світла тема): побачив темне кільце фокуса, рамку поля пошуку і тонку рамку картки.
- Перемкнув на темну тему і сфокусував поле пошуку: побачив жовте кільце фокуса, поле видно на чорному фоні.
- Прочитав консоль: помилок і попереджень немає.

Не перевірялось:

- Справжня вузька ширина на телефоні (вікно Chrome не стає вужчим за 500 px, 320 px змодельовано через JS).
- Перезавантаження в темній темі при світлій ОС.
- Loader, помилка введення, помилка з Retry і картка результату пошуку в обох темах.
- Контраст у цифрах, інші браузери, заблокований `localStorage`.
- Рамка картки в темній темі (за кодом вона прозора).

## Feature 4

### Prompt

````text
Нам потрібно зробити модальне вікно з деталями даного покемона. В модальному вікні мають знайтися усі його Деталі. Модальне вікно має закриватися клавішою Escape або кліком поза ним. У полів не може бути undefined або null і порожніх полів. Готово, коли по натисканню на картку покемона відкривається модальне вікно з його деталями і закривається кліком Escape або поза модальним вікном. Перевір результати у браузері. Перед планом спитай мене все, що не зрозуміло, і все, що би рішив сам 

Після
  затвердження плану спершу створив Notice MD розділ Future 4 з підрозділом Prompt Plan
  Changes і Plan. У Plan Changes перелічи українською, що я просив змінити в плані, або
  напиши None. У план встав затверджений план без змін, тільки зроби його заголовки на 3
````

### Plan changes

None

### Plan

#### Feature 4: Pokémon details modal

##### Context

Cards in the catalog show a short summary. The user wants a modal with all details of a Pokémon, opened by a click on a card. It closes on Escape or on a click outside it. No field may show `undefined`, `null` or an empty value. Done when click → modal opens → Escape / outside click closes it. Result is checked in a browser.

##### Decisions (from your answers)

- Modal content: photo, name, id (number), types, size (height + weight), held items, 6 base stats (same as card), plus **base experience** and **abilities** (hidden ability marked). No moves. No `/pokemon-species` request: all data comes from the existing `/pokemon` response, so the modal opens instantly (no second loader).
- Empty data: hide the whole row/section (no "—"). Missing photo keeps the existing "No photo" text.
- Native `<dialog>` with `showModal()`. No new dependency.
- Close: Escape, click on backdrop, and a "×" button.
- Modal opens from catalog cards and from the search-result card.
- Card layout stays as is; it only becomes clickable.

##### Steps

1. `src/types.ts`: add to `PokemonApiResponse` `base_experience: number | null` and `abilities: { ability: { name: string }; is_hidden: boolean }[]`. Add to `Pokemon` `baseExperience: number | null` and `abilities: { name: string; hidden: boolean }[]`.
2. `src/api/pokemon.ts` `toPokemon`: map the two new fields. Reuse the existing function; no new request.
3. `src/components/PokemonModal.tsx` (new): props `pokemon: Pokemon | null`, `onClose`. Uses `<dialog>`: `showModal()` / `close()` in an effect; the `close` event calls `onClose` (covers Escape); a click where `e.target === dialog` calls `onClose` (padding lives on an inner div so only the backdrop hits the dialog itself). "×" button with `aria-label="Close"`. Each row renders only when it has a value. Reuse `formatName` and the stat-bar markup from `PokemonCard.tsx` (move the shared bits into one small shared file instead of copying). Tailwind classes follow the card's light/dark style. Content scrolls inside the dialog on small screens.
4. `src/components/PokemonCard.tsx`: add `onOpen` prop. Make the card name a `<button>` stretched over the card (`after:absolute after:inset-0`, card gets `relative`), so the card is keyboard-focusable without nesting interactive elements. Add hover/focus ring.
5. `src/App.tsx`: state `selected: Pokemon | null`. Pass `onOpen={setSelected}` to both card usages. Render `<PokemonModal pokemon={selected} onClose={() => setSelected(null)} />`.
6. `src/index.css`: `body:has(dialog[open]) { overflow: hidden }` to stop page scroll behind the modal.
7. `NOTES.md`: after approval, first add section "Feature 4" with sub-sections Prompt (your prompt unchanged), Plan changes (Ukrainian list of your plan changes, or None) and Plan (this plan, headings lowered by three levels), same format as Features 1–3.

##### Verification

- `npm run build` (tsc + vite) and `npm run lint`.
- Browser (Claude in Chrome, `npm run dev`): click a card → modal shows all fields; Escape closes; backdrop click closes; "×" closes; click inside the modal does not close it; open from a search result; dark and light theme; narrow viewport scroll; check a Pokémon without held items (row hidden); read the page text of the modal for `undefined` / `null` / empty values; read console errors.
- Not provable by the checks: visual polish and touch behavior on a real phone.

### Code review

`/code-review` знайшов 1 важливе зауваження і 3 дрібних. Критичних помилок немає. Ви попросили виправити рекомендовані пункти (1 і 3). Пункти 2 і 4 ви не вибирали, вони не виправлені.

1. `PokemonModal.tsx:43` (важливе): модалка закривається, якщо натиснути мишу всередині, потягнути на фон і відпустити. Рішення: виправити (запам'ятовується ціль `mousedown`, закриття лише коли натискання і відпускання були на `<dialog>`).
2. `PokemonCard.tsx:12` (дрібне): рамка фокуса картки залежить від `:has()`, а на кнопці `outline-none`, тому в старих браузерах фокус не видно. Рішення: не виправляти.
3. `index.css:13` (дрібне): зникає смуга прокрутки при відкритті модалки, сторінка зсувається. Рішення: виправити (`scrollbar-gutter: stable` на `html`).
4. `PokemonModal.tsx:38` (дрібне): `onClose` викликається двічі (кнопка і подія `close`). Зараз це безпечно. Рішення: не виправляти.

### After review

1. Виправити рекомендовані пункти рев'ю (1 і 3).

Пояснень ви не просили.

### Browser check

Перший прохід (до виправлень рев'ю):

- Відкрив `localhost:5173`: побачив 20 карток.
- Клікнув назву першої картки (Bulbasaur) через JS: модалка відкрилась з фото, #1, типами, Size, Base experience 64, Abilities (Chlorophyll позначено Hidden) і 6 статами. Рядка Items немає, `undefined`/`null`/`NaN` у тексті немає.
- Зробив скріншот: модалка по центру на затемненому фоні, кнопка «×» угорі праворуч.
- Надіслав через JS синтетичний Escape: модалка не закрилась (це особливість `<dialog>`).
- Натиснув справжній Escape: модалка закрилась.
- Побачив у тексті розміру «0.7 M, 6.9 Kg» (клас `capitalize` псував одиниці). Виправив і перезавантажив.
- Клікнув Charizard через JS: модалка відкрилась, розмір «1.7 m, 90.5 kg», `undefined`/`null`/`NaN` немає.
- Клікнув усередині модалки: лишилась відкритою.
- Клікнув на фон поза модалкою: закрилась.
- Клікнув «×»: закрилась.
- Ввів `pikachu` у пошук, відкрив єдину картку: модалка з #25, Items «Oran Berry, Light Ball», `undefined`/`null`/`NaN` немає, `body` має `overflow: hidden`.
- Прочитав консоль (лише помилки): помилок немає.

Другий прохід (після виправлень рев'ю):

- Перезавантажив `localhost:5173` і відкрив першу картку: `scrollbar-gutter` у `html` дорівнює `stable`.
- Затиснув мишу всередині модалки, потягнув на фон і відпустив: модалка лишилась відкритою.
- Клікнув на фон: закрилась.
- Відкрив знову і натиснув справжній Escape: закрилась.

Не перевірено: світла тема і вузький екран у модалці, навігація клавіатурою, дотик, зсув сторінки при появі прокрутки (лише значення `scrollbar-gutter`).

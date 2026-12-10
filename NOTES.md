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

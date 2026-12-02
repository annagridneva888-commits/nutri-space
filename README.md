# NUTRI SPACE

«Пространство знаний и заботы о себе» — демонстрационное приложение для портфолио. В нём есть Академия, рецепты, дневник, материалы, вебинары, профиль, помощник с готовыми ответами и кабинет эксперта. Имя участницы, расписание и аналитика используются для демонстрации. В архиве вебинаров доступны слайды с автопоказом.

## Что входит в комплект

- `nutri-space-source.zip` — редактируемый проект на React, TypeScript, Vite и Tailwind CSS, локальные данные, изображения, шрифты и workflow в `.github/workflows/pages.yml`.
- `nutri-space-production.zip` — готовые статические файлы. Для способа публикации ниже используйте архив с исходниками. GitHub Actions соберёт актуальную версию самостоятельно.

Избранное, прогресс, настройки, Дневник и пробные изменения из кабинета эксперта сохраняются в `localStorage` текущего браузера. Используйте вымышленные записи. Изменения в демо-кабинете доступны только на том же адресе сайта и в том же браузере. Чтобы внести общие для всех посетителей изменения, отредактируйте исходники и обновите сайт.

## Локальный запуск

Понадобятся Node.js 22.12 или новее и npm. Распакуйте исходники и выполните команды в папке с `package.json`.

```text
npm ci
npm run dev
```

Откройте адрес, который напечатает Vite. Для проверки production-сборки запустите следующие команды.

```text
npm run build
npm run preview
```

`npm run build` проверяет типы, создаёт папку `dist/` и подготавливает кэш для автономного запуска. Используйте выведенный HTTP-адрес для предпросмотра. На GitHub Pages сайт обслуживает GitHub, и локальный компьютер можно выключить.

## Бесплатная публикация на GitHub Pages

После подтверждения публикации используйте общедоступный репозиторий GitHub Free. Его исходники и сайт будут видны посетителям. Для этого проекта достаточно стандартного адреса GitHub Pages и GitHub-hosted runner. [Условия GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

1. Создайте на GitHub новый **Public**-репозиторий, например `nutri-space`. Оставьте его пустым при создании, чтобы подключить готовые исходники.
2. Распакуйте `nutri-space-source.zip`. В папке с `package.json` должны быть `src/`, `public/`, `package-lock.json` и скрытая папка `.github/`.
3. Если раздел **Settings → Pages** уже позволяет выбрать источник, в разделе **Build and deployment** установите **Source → GitHub Actions**. Если сначала требуется ветка, вернитесь к этому шагу сразу после отправки кода.
4. В терминале из корня проекта выполните команды. Вместо `YOUR-LOGIN` укажите своё имя пользователя. Если выбрали другое имя репозитория, подставьте его в URL.

   ```text
   git init -b main
   git add .
   git commit -m "Prepare NUTRI SPACE demo"
   git remote add origin https://github.com/YOUR-LOGIN/nutri-space.git
   git push -u origin main
   ```

5. После выбора **GitHub Actions** откройте **Actions → NUTRI SPACE · GitHub Pages**. Если отправка в `main` уже запустила успешное развёртывание, дождитесь его окончания. Если первый запуск произошёл до выбора источника или workflow ещё не запускался, нажмите **Run workflow**, выберите `main` и запустите его.
6. Откройте ссылку из задания **deploy** или из **Settings → Pages**. Для проектного репозитория она будет вида `https://YOUR-LOGIN.github.io/nutri-space/`. Для репозитория `YOUR-LOGIN.github.io` сайт откроется в корне домена.
7. Проверьте прямую ссылку `https://YOUR-LOGIN.github.io/nutri-space/#/recipes` в новой вкладке и обновите страницу. Откройте рецепт, затем проверьте его сохранение в профиле. На телефоне проверьте нижнее меню и меню дополнительных разделов в шапке.

Workflow читает путь сайта из `actions/configure-pages`, передаёт его Vite и публикует каталог `dist/`. В маршрутах вида `/#/academy` и `/#/recipes/oatmeal` браузер обрабатывает фрагмент после `#` внутри приложения. Поэтому переход по прямой ссылке и перезагрузка открывают нужную страницу статического сайта. [Публикация Vite на GitHub Pages](https://vite.dev/guide/static-deploy.html#github-pages)

### Если развёртывание не запустилось

- **Pages site not found** в шаге настройки. Проверьте **Settings → Pages → Source → GitHub Actions**, затем запустите workflow из `main`.
- Workflow отсутствует во вкладке **Actions**. Проверьте, что файл `.github/workflows/pages.yml` находится в корне репозитория и попал в ветку `main`. Если Actions отключены в репозитории, включите их в **Settings → Actions → General**.
- Страница открывается без оформления или отображается 404. Откройте URL из задания **deploy** и убедитесь, что используется опубликованный артефакт workflow. Внутренние ссылки должны содержать `#/`.

## Как обновлять проект

1. Отредактируйте нужные файлы. Основные демонстрационные данные находятся в `src/data.ts`, изображения — в `public/images/`, оформление — в `src/styles.css`. При правке существующих курсов, уроков и рецептов сохраняйте их идентификаторы, чтобы действующие ссылки, прогресс и избранное продолжали работать.
2. Выполните `npm ci` после изменения зависимостей или при первом запуске в новом окружении. Проверьте версию командами `npm run build` и `npm run preview`.
3. Сохраните изменения в Git. После отправки изменений в `main` workflow соберёт и опубликует новую версию автоматически.

   ```text
   git add .
   git commit -m "Update NUTRI SPACE content"
   git push origin main
   ```

4. Дождитесь зелёного статуса задания **deploy** и откройте сайт. Если он был открыт во время обновления, закройте все его вкладки и откройте снова, чтобы браузер активировал новую версию автономного кэша.
5. Чтобы вернуть предыдущую опубликованную версию, создайте коммит через `git revert <идентификатор-коммита>` и отправьте его в `main`. Workflow заново опубликует восстановленные исходники.

Манифест PWA и service worker входят в сборку. На HTTPS совместимый браузер может предложить установку. Автономное открытие страниц доступно после успешной загрузки сайта и завершения кэширования. Демо-записи и прогресс остаются в текущем браузере.

## Изображения и шрифты

Семь WebP в `public/images/` получены из двух файлов, созданных встроенным OpenAI ImageGen. Для главной использован кадр с тарелкой тыквы, нута и авокадо. Для карточек использованы шесть отдельных кадров из мастер-листа.

Шрифты Manrope и Cormorant Garamond доставляются в составе сборки. Тексты их лицензий OFL находятся в `public/licenses/`.

<details>
<summary>Запросы для генерации изображений</summary>

**Главный кадр**

> Wide landscape 3:2 photographic asset for a Russian premium wellness editorial website, no text. High angle 45 degree tabletop composition. A ceramic plate with a vibrant warm composed lunch of roasted chickpeas, sliced avocado, wilted greens, burnt orange pumpkin wedges and a sprinkle of sesame, right of center, two linen folds in upper right, an olive sprig, antique silver fork, directional soft sunshine grazing diagonally. Muted warm taupe plaster background, subtle film grain, layered believable food styling, deep shadow contrast and analog European food photography. Edge to edge photographic, real physical objects and natural textures; no humans, no labels, no borders.

**Мастер-лист для карточек**

> Generate one edge-to-edge seamless-layout editorial photography contact sheet MASTER, 3 columns exactly evenly spaced x 2 rows exactly evenly spaced, six separate equally sized rectangular panels, no white gutters, no gaps, no lettering, absolutely straight framing partitions at x=1/3, 2/3 and y=1/2. Each photo will be cropped and used independently, keep focal objects centered in each cell. In reading order: (1) oatmeal bowl with blueberries, sliced pear and almond flakes on light linen; (2) bright green herby quinoa or bulgur salad in ivory plate with chickpeas, cucumber, parsley; (3) warm golden roast vegetables and chickpeas in a shallow earthenware bowl on rustic cloth; (4) yogurt with honey and baked pear slices in white bowl on warm oat linen; (5) roasted vegetable and ricotta family flatbread on a dark baking tray with olive green napkin; (6) simple rye open toast with flaky baked salmon, radish slices, cucumber and dill on cream ceramic. Consistent high-end Kinfolk natural culinary photography, deep olive and earthen neutral details, soft but directional daylight, slight film grain, accurate food colors. Landscape 3:2 overall contact sheet, no people, no typography, individually articulated exact dishes.

</details>

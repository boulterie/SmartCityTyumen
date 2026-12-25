# Личный кабинет

В рабочем проекте схема уже применена. Для чистой базы сначала выполнить restore_catalog.sql, затем account_projects_and_teams.sql. Проверка check_account_access.sql выполняется в транзакции с откатом.

Профиль использует email и full_name из Supabase Auth. Включить Email и Confirm email. В Authentication → URL Configuration установить Site URL в `https://smartcitytmn.bothost.tech/` и добавить `https://smartcitytmn.bothost.tech/**` в Redirect URLs. Если адрес возврата, переданный приложением, не разрешён, Supabase может использовать Site URL. Для локальной версии дополнительно разрешить `http://127.0.0.1:4173/tyumen-smart-city/`.

В шаблоне письма подтверждения использовать ссылку `{{ .ConfirmationURL }}`, чтобы Supabase сохранил переданный приложением адрес возврата. Не подставлять `localhost` или `{{ .SiteURL }}` непосредственно в ссылку.

Для локальной проверки после сборки запустить в разных терминалах

    npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
    npm run auth:local

Вторая команда нужна только для стандартного адреса возврата http://localhost:3000/. Она перенаправляет браузер на локальный сайт. Письма открывать на том же компьютере.

Для публикации после проверки в Supabase Table Editor у выбранной строки projects установить published в true и изменить status на «В работе». Перед публикацией проверить данные инициатора и описание. Команды остаются приватными. В клиент передавать только URL и publishable key.


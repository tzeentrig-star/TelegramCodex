# Восстановление на Windows

Исходники тестовой версии. Клонирование и установка зависимостей не запускают бота. Старые чаты, файлы, настройки модели, Telegram ID и ключи в архив не входят.

1. Скачай ZIP репозитория и распакуй в постоянную папку без пробелов, например C:\Projects\TelegramCodex. Для GitHub ZIP проверь, что открыл папку с package.json. Если Windows заблокировала загруженные скрипты, сначала проверь их содержимое и свойства файлов.
2. Установи Git, Node.js 22 с npm и Codex CLI. Тестовая среда использовала Node 22.24.0 и Codex 0.178.0. Проверь путь к codex.exe в codex.mjs, по умолчанию %LOCALAPPDATA%\Programs\OpenAI\Codex\bin\codex.exe. Для PSD нужен Photoshop с COM, проверялся Photoshop 2025.
3. Войди в Codex через ChatGPT. Открой PowerShell в папке проекта и выполни команды ниже. Установка речи загружает модель с Hugging Face. Для текстового режима её можно пропустить.

```powershell
npm.cmd ci --ignore-scripts --no-audit --no-fund
node voice.mjs --install
codex login status
node codex.mjs --check
node --check bot.mjs
```

4. Когда решишь включить проект, получи токен отдельного бота в @BotFather, запусти Setup.cmd и следуй README.md. Если восстанавливаешь на старом ПК, сначала убедись, что прежняя копия выключена. Не запускай две копии с одним токеном.
5. Проверь /menu и /models, затем отправь короткий вопрос. Для теста Photoshop приложи небольшой PSD с подписью /layer SALE или /blank Фон. Для отключения запусти Stop.cmd. Команда /stop останавливает задачу, сам бот остаётся активным.

Локальный сервер для больших файлов не входил в тестовую установку. Для обычного режима файл %LOCALAPPDATA%\TgPersonalCodex\local-api.enabled должен отсутствовать. Дополнительные тесты test.mjs и verify.mjs используют лимит ChatGPT. Для verify.mjs требуется исходная структура с проектом в outputs/TelegramCodex и соседней с outputs папкой work.

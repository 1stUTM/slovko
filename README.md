# Slovko 3.0

Словацкий язык и шахматы без регистрации. Приложения используют локальный интерфейс WebView со встроенными уроками, словарём, записями и шахматными задачами. Сайт для запуска не требуется.

## Скачать

- [Android 8 и новее · подписанный APK](https://raw.githubusercontent.com/1stUTM/slovko/main/downloads/Slovko.apk)
- [Windows x64 · ZIP](https://raw.githubusercontent.com/1stUTM/slovko/main/downloads/Slovko-Windows.zip) — распакуйте всю папку и откройте Slovko.exe. Нужен Microsoft Edge WebView2 Runtime.
- [iPhone и iPad · исходный проект Xcode](https://raw.githubusercontent.com/1stUTM/slovko/main/downloads/Slovko-iOS-Xcode.zip) — распакуйте, откройте Slovko.xcodeproj на Mac и выберите свою команду в Signing & Capabilities. Архив содержит исходный код для iOS 16+, без подписи Apple.

## Обновления

Программа проверяет downloads/version.json при запуске и по кнопке в профиле. Установка новой версии требует подтверждения. На Android обновляйте поверх текущей версии с той же подписью. На Windows распакуйте новую папку. Прогресс хранится на устройстве, отдельно от предыдущей веб-версии. Распознавание речи по запросу может использовать сетевой сервис системы.

## Исходники

Общие материалы находятся в корне. Для подготовки встроенных ресурсов используйте node native/prepare.cjs ПУТЬ_К_ПАПКЕ_ASSETS. Для iOS укажите native/ios/assets. Установочные архивы уже содержат все ресурсы. Android использует SDK 35 и Java 8, Windows использует .NET Framework и Microsoft.Web.WebView2 1.0.3537.50. Ключ подписи хранится вне репозитория.

[Предыдущая веб-версия](https://1stutm.github.io/slovko/) · [Источники и лицензии](LICENSES.txt)

[Сборка iOS 3.0 без подписи](https://raw.githubusercontent.com/1stUTM/slovko/main/downloads/Slovko-unsigned.ipa) собрана в Xcode с отключённой подписью. Для установки на устройство нужна действующая подпись Apple.

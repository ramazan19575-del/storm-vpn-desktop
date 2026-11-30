# Storm 2.0 — VPN для Windows

Десктоп-приложение Storm VPN (Electron + Xray/sing-box).

## Скачать

Готовый установщик и портативная версия — в разделе [Releases](../../releases).

- **Storm-2.0-setup-x.y.z.exe** — установщик (ярлык на рабочем столе, запуск от администратора для TUN).
- **Storm-2.0-portable-x.y.z.exe** — портативная версия, без установки.

Подписка добавляется ссылкой из Telegram-бота или QR-кодом.

## Сборка из исходников

```bash
npm install
npx electron-builder --win
```

Ядра (`core/xray.exe`, `core/sing-box.exe`, geoip/geosite) в репозиторий не входят — положите их в папку `core/` перед сборкой.

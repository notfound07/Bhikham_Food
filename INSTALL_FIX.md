# Install Fix

This project uses a stable compatible dependency set:

- Next.js 14.2.16
- React 18.3.1
- React DOM 18.3.1
- date-fns ^3.6.0
- react-day-picker 8.10.1

Run these commands from the project folder:

```bash
rm -rf node_modules package-lock.json
npm cache verify
npm install
npm run dev
```

Do not use `--force` unless you intentionally want npm to ignore dependency safety checks.

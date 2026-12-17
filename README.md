# Qadam AI (Қадам AI)

A study tracker and AI tutor for school students in Kazakhstan, grades 5–11.

Live app: https://qadam-ai.ai.studio

## What it does

- **Understanding tracker:** students rate how well they understood each topic from 1 to 5.
- **Spaced repetition:** topics come back for review on a schedule.
- **AI tutor:** explains topics, writes cheat sheets, and creates and checks quizzes. It uses Google Gemini.
- **Exam preparation:** for SOR (БЖБ), SOCH (ТЖБ) and final exams.
- **Browser reminders:** a daily check-in at a time the student chooses.
- **Languages:** Kazakh, Russian and English.

## Tech stack

React, TypeScript, Vite and Tailwind CSS on the frontend. Express on the server. Firebase for sign-in and data.

## Run it locally

You need Node.js 22.18 or newer.

```bash
npm install
cp .env.example .env
npm run dev
```

Then open http://localhost:3000.

| Variable | Required | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | For AI features | Google Gemini API key |
| `APP_URL` | No | Address where the app is hosted |

Keep real values in `.env`, which Git ignores. Never commit tokens or keys.

To use your own Firebase project, replace the values in `firebase-applet-config.json` and deploy `firestore.rules`.

## Check your changes

```bash
npm run lint    # type check
npm run build   # production build
```

## Contributing

Bug reports, translations and corrections to curriculum content are welcome. Please open an issue before starting a large change.

If you find a security problem, do not post tokens or personal data in an issue.

## License

[MIT](LICENSE)

# Skillnox AI demo

A demo of Skillnox AI, a mock interview and career platform for students, with the same student screens as the live app. It runs entirely in the browser.

**[Open the demo](https://skillnox-ai-demo.vercel.app)** and sign in with `demo` / `demo`.

## What you can try

- **Mock interview**: five spoken questions with follow-ups, then a scored report. No microphone or screen sharing? Choose sample devices in the Demo menu.
- **Resume and job match**: see a sample resume analysis and compare it with any job text.
- **Career-Ops**: browse sample jobs, get a match score, a tailored CV and a cover letter.
- **Application tracking**: record each step from applied to offer.
- **Reports**: open a shared report at `/shared/report/demo-report`.

## How the demo differs from the live app

- A small in-browser backend (`client/src/demo`) answers the API requests. Your progress is saved in local storage.
- A scripted interviewer replaces the AI model. It scores answers by the main ideas they mention and by their length.
- Resume uploads are not read. The analysis and the PDFs are samples.
- The people, employers' job posts, scores and testimonials are invented.
- The admin tools, proctoring detectors and server are not included.

## Run it locally

```bash
npm install
npm run dev
```

`npm run build` checks the types and writes the site to `dist`.

Built with React, TypeScript, Vite, Tailwind CSS and Framer Motion.

# Oriel sign-up

An animated sign-up and log in page where your profile card builds itself as you type. Oriel is a made-up community for creators, designed by [Sammy Fash](https://github.com/sammyfash) as a design study. The code is free to use in your own projects.

Built with React 19, Motion and Vite. It is designed for desktop screens.

## What it does

- **The profile card fills in live.** The panel on the right starts as a collage. When you type the first letter of your name, it flips over and your profile card pops out. Every letter you type springs into place on the card.
- **The card shows where you are.** A ring on the card slides to whichever detail you are filling in, and a profile strength bar rises as you add each one.
- **Fields respond as you type.** Each field confirms a valid answer with a tick, and the username field checks whether the name is free while you type.
- **Choices slide.** The "What do you make?" pills and the Log in and Sign up toggle have a highlight that slides between options.
- **Email verification feels quick.** The code arrives as a notification on the page. A wrong code shakes the boxes and a right one makes them hop. The demo code is `482913`.
- **Adding a photo.** You can drop in your own photo and crop it, or pick one of five avatars.
- **A finish screen.** When you are done, the panel opens out over the whole page to show your finished profile, with confetti and work from other members around it.

All motion follows your system's reduced motion setting.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:5188.

## Use it in your own project

- `src/paper/PaperDesk.tsx` holds the page: the form, each step, the profile card and the finish screen. Each piece (`Field`, `Typed`, `FocusRing`, `Completion`, `VerifyPanel`, `Finale`) is a small component you can lift on its own.
- `src/useSignup.ts` holds the form state and checks. The username check and email code are faked for the demo, so connect them to your own backend.
- `src/styles/tokens.css` holds the colours, type and spacing, and `DESIGN.md` explains how they are used.

## Images

The collages, avatars and work photos were made with Google Nano Banana 3 and GPT Image 2.6 on Magnific. They are demo content, so swap them for your own.

## License

MIT. See [LICENSE](LICENSE).

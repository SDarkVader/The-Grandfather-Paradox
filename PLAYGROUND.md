# Meridian Works in OpenAI Platform Playground

[Chapter II engineering and Playground build kit](chapter2/README.md) · [PDF](chapter2/Meridian-II.pdf) · [Word](chapter2/Meridian-II.docx)

[Open Playground](https://platform.openai.com/playground) · [Play the build](https://sdarkvader.github.io/The-Grandfather-Paradox/) · [Source on GitHub](https://github.com/SDarkVader/The-Grandfather-Paradox) · [Engineering notes](API.md)

The Grandfather Paradox is a landscape mobile engineering game. The protagonist's daughter is on the 03:17. He has three seconds in the present to see whether the machine he built in 1890 saved her. In 2140 he can find out why the crossing failed. Every completed core travels. Its geometry determines the damage, the investigation and what he returns to.

## Set up a Meridian Works agent

Use the same brief in two places. Playground is useful for testing the design brief and reviewing proposed mechanics. Codex Cloud can work on the actual GitHub files, run the game tests and prepare a pull request.

### 1. Start in Playground

1. Extract the supplied Playground pack. Open [OpenAI Platform Playground](https://platform.openai.com/playground) in your intended project. Start a blank text or chat session. Pick a coding-capable reasoning model available in that project. Medium reasoning is a practical starting point.
2. Paste **Developer.txt** into the developer or system instructions field. Put **HANDOVER.md** and **playground/expansion.txt** in the user message. If the interface offers one text field, paste **First request.txt** there instead. That file combines all three. Run it once.
3. Expect a design proposal with a visible consequence, a recoverable mistake and a test. Reject proposals that disclose solutions, recycle an investigation or move the camera on a missed touch. For a second experiment, ask how a different crossing history affects the proposed chapter.
4. For code review, use a fresh conversation with the same instructions and one relevant source packet such as Survey.txt. Source packets include technical spoilers. The expansion request alone is spoiler-free. Keep the files as your reusable prompt. No saved prompt ID, API key in the game or game-save export is required.

### 2. Connect the working repository

1. Open [Codex Cloud](https://chatgpt.com/codex). Connect GitHub and grant access to **SDarkVader/The-Grandfather-Paradox**. Select the repository and main as the starting branch. If the repository is missing, check the GitHub installation's selected repositories.
2. Use a Linux environment with Node 22 or later, npm, Python 3 and Chromium. Install the dependencies with **npm install**. Some tests use /usr/bin/chromium directly. Check the executable before running them. The repository includes **AGENTS.md** with the project conventions.
3. Start a task with the following text.

> Read AGENTS.md and HANDOVER.md. Confirm the repository, branch and version. Run node routing-test.cjs and report the result without spoilers. Read playground/expansion.txt and propose one Chapter II chain that follows from what I built in Meridian Works. Explain how two different histories change the playable mechanism. Leave the source unchanged for this review.

4. After choosing a design, use the following implementation request.

> Implement the approved chain on a branch. Keep the existing saves playable and the camera locked during interaction. Test failure, recovery, reload, a clean new story and a previously solved timeline. Rebuild the packed game. Show a landscape capture and the test results. Prepare a pull request for review.

Merging into main updates GitHub Pages. Keep the old installation and use its title-screen update. Plain Playground text has no automatic access to the repository or device. The game itself runs offline.

### Official references

- [OpenAI prompting](https://developers.openai.com/api/docs/guides/prompting/) and [Playground prompt changes](https://help.openai.com/en/articles/9824968-prompt-management-in-playground)
- [Codex Cloud and repositories](https://developers.openai.com/codex/cloud/)
- [Agent Builder status](https://developers.openai.com/api/docs/guides/agent-builder/). The old visual builder is retired. A separate hosted agent service is optional for this project.

## Refresh a source packet after a change

The handover already includes ready-to-use text. For a later build, `python3 context.py pod` prints a fresh user message from the checkout. Use `python3 context.py --pack /tmp/meridian` to write all messages and the developer instructions together. No model call occurs.

| Topic | Main sources |
| --- | --- |
| transit | orrery.js, hall.js, layout.js, game.js, engine.js, rigging.js, pointer-tests.js, transit-test.cjs |
| water | water.js, water-test.cjs, pump-test.cjs |
| pod | pod.js, pod-lift.js, pod-seat.js, pod-hall.js, rigging.js, game.js, pod-test.cjs |
| sound | audio.js, audio-test.cjs, listen.cjs, title/menu.js |
| core | assembly.js, core.js, chronology.js, passage.js, rigging.js, assembly-test.js, bench.json |
| story | engine.js, chronology.js, passage.js, notes.js |
| survey | chronology.js, routing-test.cjs, forensics.js, optics.js, tide.js, membrane.js, cell.js |
| harbour | present.js, present-test.js, hall.js, audio.js |
| profiles | title/ledger.js, title/menu.js, engine.js, save-test.cjs |
| title | title sources, layered artwork references and landscape guard |
| display | hall.js, finish.js, game.js, game.html, density-test.cjs |
| offline | pack.py, title/worker.js, title/offline.js, app.webmanifest, e2e.cjs |

## Accept a change

Use Node 22+, Python 3, npm and Chromium. Install the development dependencies with `npm install`. Use `CHROMIUM` if the executable is outside /usr/bin/chromium.

```sh
npm run check
npm run test:density
node listen.cjs
```

Rebuild with `python3 pack.py` after editing game source. Inspect the packed document, service worker and both standalone files together. See [API.md](API.md) for upgrade tests, browser checks and publishing. Run `npm run test:live` after Pages deploys. Browser tests exercise software WebGL and touch emulation. Speaker latency and thermal performance still need a physical phone.

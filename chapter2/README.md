# Chapter II • Chat Playground build kit

Baseline 3cc8568 • game 0.9.11 • isolated development only

## On the phone

1. Open https://platform.openai.com/playground and confirm the intended project. In the Chat screen shown, tap Configure. Paste Prompt.txt in Prompt. Keep Text format on text. Start with a coding-capable model available in the project and medium reasoning. No tool is needed for the initial patch.
2. Go back to Chat. Paste First-message.txt in Ask anything and send. This bundle file includes the first task, the engineering brief and the relevant source. If working from GitHub alone, send First-task.txt with Engineering.md, Route-audit.cjs and the root chronology.js. Do not paste the whole HTML build.
3. Expect two proposed files and a test report. A text response has not changed GitHub. The Code button shows the integration example for the prompt. If the response contains only a diff, use a connected coding workspace to apply it on a separate branch and run the checks. No key belongs in Chat or the game.

## When the model needs to build

In Configure, Hosted Shell is optional if available for your project and model. Supply a working copy to the execution environment separately. A chat attachment or File search alone does not establish a writable checkout. Ask it to confirm the current directory and read package.json, chronology.js and chapter2/Engineering.md before editing. If the files are missing, use the bundled Source folder with a connected repo runner. Local Shell and Apply patch require an executing client. Leave them off for plain Chat. Never assume the shell can push to GitHub.

From the repository root on a development branch, use Node 24, Python 3 and Chromium. Run npm install, node chapter2/Route-audit.cjs, then node chapter2/route-test.cjs once generated. Run npm run build, npm test, npm run test:browser and npm run test:installed for game integration. Verify a clean diff, retain console failures and compare a real landscape phone and tablet before promotion. The audit checks the proposed distribution only. It cannot test a save guard that has yet to be built.

## Subsequent tickets

II-02 • Add a child-slot transaction and schema validation in title/ledger.js. Verify storage errors leave the parent intact. Keep old saves opt-in. Test with save-test.cjs.

II-03 • Prototype SH–01 alone in a development room. Read engine.js, hall.js, game.js, game.html and pack.py. Include a negative touch test and a visual proof of contact loss. Review legibility before building further stations.

II-04 • Connect one complete branch to its aged pod and Empty House checkpoint. Capture interruption and resume at each commit. Apply the same save contract to the other branches with independently designed mechanisms. No placeholder endings for unfinished routes.

II-05 • Run all release gates on sheet 11. Keep automated route coverage separate from blind playtest findings. Do not publish until the creator approves the new chapter.

## References

[Engineering brief](Engineering.md) · [OpenAI shell guide](https://developers.openai.com/api/docs/guides/tools-shell) · [Apply patch](https://developers.openai.com/api/docs/guides/tools-apply-patch) · [Repository](https://github.com/SDarkVader/The-Grandfather-Paradox)

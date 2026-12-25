# EditUI

![EditUI demo: click a live element, leave a note, and collect the edits](docs/editui-demo.gif)

[![Add to Chrome](https://img.shields.io/badge/Add%20to%20Chrome-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/editui/kolehloegjbpkeehflbdkjkdmljobfak)

[Add EditUI to Chrome](https://chromewebstore.google.com/detail/editui/kolehloegjbpkeehflbdkjkdmljobfak)

--

[![Mozilla Add-on Version](https://img.shields.io/amo/v/editui)](https://addons.mozilla.org/en-US/firefox/addon/editui/)

[Add EditUI to Firefox](https://addons.mozilla.org/en-US/firefox/addon/editui/)

You can see the UI bug, and the agent cannot, so stop describing which element.

![Three edits collected in the review tray: the heading, the cards, and the button](store/screenshots/02-collect-edits.jpg)

Works with Claude Code / Cursor / Codex

Click the element, write the note, keep going, then paste one prompt. No account, no repo setup, and no MCP.

Made by [Usercall](https://usercall.co). Site: [editui.app](https://www.editui.app).

## How it works

Point → Prompt → Collect → Send

1. **Point.** Turn on Edit Mode and click a live element.
2. **Prompt.** Write the change you want.
3. **Collect.** Keep reviewing. Every note stays in the batch.
4. **Send.** Copy the batch and paste it into Claude Code, Cursor, Codex, or anywhere else that takes text.

### One quick edit

Hover an element and press Command-Shift-E (Ctrl-Shift-E). The note box opens on that element. Type the change and press Enter: the prompt is copied and Edit Mode closes.

Enter always copies the open note. To collect it in the batch instead, click **Add**.

## Privacy

The extension is local-first. Notes stay in `chrome.storage.local` until you copy a prompt and paste it yourself. The content script is on every page so the toolbar button can start a review, and it does not read the page until Edit Mode is on. The extension has no account and no backend. Details are in [`store/privacy-policy.md`](store/privacy-policy.md).

## Build the extension

Node.js 22 and pnpm 10.

```bash
pnpm install
pnpm dev
```

Load `output/chrome-mv3` at `chrome://extensions` as an unpacked extension. The toolbar icon, or Command-Shift-E (Ctrl-Shift-E), toggles Edit Mode. The shortcut also opens the note box on the element under the cursor.

```bash
pnpm build
pnpm zip
pnpm test
pnpm typecheck
```

`pnpm zip` writes the store package under `output/`. `pnpm test:e2e` needs a display. See [CONTRIBUTING.md](CONTRIBUTING.md).

### Firefox

Firefox uses the same extension code with an explicit Manifest V3 target:

```bash
pnpm build:firefox
```

In Firefox, open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on**, and select `output/firefox-mv3/manifest.json`. Open or reload a normal web page, then use the toolbar icon or Ctrl-Shift-E (Command-Shift-E on macOS) to toggle Edit Mode. If Firefox requests site access, allow it for the page you are testing. Firefox internal pages and other restricted pages cannot run the extension.

Temporary add-ons are removed when Firefox closes. After rebuilding, click **Reload** for EditUI in `about:debugging` and reload the page you are testing.

```bash
pnpm dev:firefox # Launch a separate Firefox development profile with live reload
pnpm zip:firefox # Write the Firefox package under output/
```

The ZIP is an unsigned build artifact, not a permanently installable release. See [CONTRIBUTING.md](CONTRIBUTING.md) for the manual Firefox test checklist.

## Publish

On `main`, run **Actions → Publish stores**. Only the `junetic` GitHub account can run it. `none` publishes the `package.json` version. `patch`, `minor`, or `major` tags the next version, publishes that version to the Chrome Web Store and Firefox Add-ons, and opens a pull request with the version bump. Merge that pull request so `main` matches the stores. Direct pushes to `main` are blocked.

Add these secrets to the `publish` environment under **Settings → Environments → publish**. The environment only allows `main`. Delete the same names from repository secrets after copying them, so another branch cannot read them:

- `CHROME_CLIENT_ID`
- `CHROME_CLIENT_SECRET`
- `CHROME_REFRESH_TOKEN`
- `CHROME_PUBLISHER_ID`
- `AMO_JWT_ISSUER`
- `AMO_JWT_SECRET`

## Marketing site

```bash
pnpm dev:web
pnpm build:web
```

The site runs at <http://localhost:3333>. Optional public settings are in [`.env.example`](.env.example).

## License

[MIT](LICENSE)

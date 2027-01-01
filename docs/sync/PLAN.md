# Accounts and sync: implementation plan

**Update, 2026-12-31: all phases are built. The owner set up the Firebase project (`evalcraft-guide`, database in `asia-south1`) and the config is filled in, so sync is on as soon as this is published. What's left: the owner's checks under Phase 4.** Later the same day: published; the owner signed in on the local copy and it showed up to date. The two-device, Safari and second-account checks haven't been reported yet. The plan below is kept as written. Lines marked **Done** or **Changed** were added after the build, and "What the build added" is at the end. The line under this one is the status from before the build.

Status: **planned, not built** (2026-12-29). Written so that a smaller model can build it.
Goal: a reader signs in with Google, and their highlights, notes, quiz answers and progress follow them to every device. Signing in is optional. Signed out, the guide works exactly as today.

## 0. Rules for whoever builds this

1. Read this file, then `PROGRESS.md`. Do the phases in order. Each has a check: **don't go on until it passes.**
2. Start from the drafts in `docs/sync/drafts/`. Don't rewrite the merge logic: it is the hard part, and it is tested.
3. If a check fails, fix the code, not the check. If you believe the check is wrong, say why before you change it.
4. Don't commit or push. The owner does that.
5. Don't touch `notes/`, or chapter text other than the one sentence in Phase 5.
6. Never put a real reader's data, a service-account key or a password in the repo. The Firebase web config is fine: Google says such keys may be in public code. The access rules protect the data.
7. The guide's code style: plain ES5-style scripts in an IIFE, no build step, no libraries except the three Firebase files. Text from readers or the cloud goes in with `textContent`, never `innerHTML`.

**Which model:** Sonnet for Phases 1–4. Haiku can do Phase 5 and the notes in Phase 6. One session per phase works well: "Read docs/sync/PLAN.md and do Phase N".

## 1. Decisions already made

| Question | Decision | Why |
|---|---|---|
| Service | Firebase: Authentication and Cloud Firestore, free Spark plan | The owner chose it. The guide stays on GitHub Pages |
| Sign-in | Google only, `signInWithPopup` | No passwords. `signInWithRedirect` needs extra hosting work on GitHub Pages |
| Library | 13.5.1 from `www.gstatic.com/firebasejs/`: `app`, `auth`, `firestore-lite` | About 115 KB compressed; full Firestore is 187 KB by itself, and live updates aren't needed |
| When it loads | When the account box is opened, or if someone signed in here before | Readers who don't sign in load nothing from Firebase |
| Where data lives | Browser first, then one document per person: `users/{uid}` | Works offline. One read per page opened |
| Conflicts | Per item, the later change wins. Deletions are remembered | A deleted highlight must not come back from another device |
| What syncs | `t2v-marks`, `t2v-quiz`, `t2v-done`, `t2v-know` | Not `t2v-theme`: that belongs to the device |

Free limits, read on 2026-12-29: 50,000 reads and 20,000 writes per day, 1 GiB stored, 50,000 monthly users, 1 MiB per document.

## 2. How it works

```
guide.js  --writes-->  localStorage (4 stores)  --event t2v-changed-->  sync.js
   ^                                                                      |
   +------------ event t2v-synced ---- sync-core.js merges <--- Firestore users/{uid}
account.js  <--- event t2v-account ---  sync.js (T2VSync.state)
```

- **`guide.js`** stays the owner of the four stores. It announces changes, and it redraws when told that the stores changed.
- **`sync-core.js`** only merges. It keeps a copy of the last known state in `t2v-sync` (the "shadow"). Comparing the stores with it shows what was added, changed or deleted.
- **`sync.js`** does sign-in and one Firestore transaction per sync. It syncs on page load, 3 seconds after a change, when the connection returns, and when the tab is hidden or shown again after a minute.
- **`account.js`** (to be written) is the button and the box.

**Cloud document:** `{ v: 1, data: "<JSON string>", updated: <server time> }`. `data` holds entries `key -> {u: time, d: data or null}`; the key forms are at the top of `sync-core.js`.

**Rules that must stay true**
1. A missing or damaged local store means "unknown", never "everything was deleted".
2. The stores are written before the shadow.
3. A cloud document that can't be read is never overwritten.
4. Two people's data on one browser are never mixed without asking (status `choose`).
5. After "delete my account", no other device may upload the data again.

## 3. The drafts, and how far they are tested

| Draft | Goes to | State |
|---|---|---|
| `assets/sync-core.js` | `assets/` | **Tested**: 16 of 16 tests pass |
| `tools/synccore.test.mjs` | `tools/` | Works |
| `guide.js.patch` | applied to `assets/guide.js` | Syntax checked only. **Not run in a browser** |
| `assets/sync.js` | `assets/` | Syntax checked only. **Never run** |
| `firebase/firestore.rules`, `firebase.json` | `firebase/` | The local emulators started with them. **The rules themselves aren't tested** |
| `tools/synccheck.mjs` | `tools/` | Written, but its first run was stopped. **No result yet**, so it may have faults of its own |

Two things to write from scratch: `assets/account.js` with its styles (Phase 3), and `privacy.html` (Phase 5).

## Phase 1: the merge logic and the hooks

**Done.** 16 merge tests pass.

1. Copy `sync-core.js` and `synccore.test.mjs` to their places.
2. `git apply --check docs/sync/drafts/guide.js.patch`, then `git apply` it. If `guide.js` has changed since and it doesn't apply, make the same edits by hand:
   - `write()` and the highlights' `save()` fire `t2v-changed` after a successful write (not for the theme).
   - `onOutsideChange(fn)` listens to `t2v-synced` and `storage`. It is used by the quiz, the topic ticks, the done toggle and the home page progress. The quiz must re-read its state, because it keeps it in memory.
   - Highlights redraw on `t2v-synced`, but not while text is selected: then they wait until the pen or bar closes.
   - The loader at the end adds the four sync scripts, only on `http(s)` addresses.
3. Create `assets/sync-config.js`:
   ```js
   /* Firebase web config: public by design. Empty apiKey = sync is off and no account button is shown. */
   window.T2V_FIREBASE = { apiKey: "", authDomain: "", projectId: "", appId: "" };
   ```

**Check:** `node tools/synccore.test.mjs` says "16 passed". `python3 -I tools/check.py .` has 0 findings. `jscheck.html` and `hlcheck.html` pass on chapters 07, 18 and 22 (commands in `PROGRESS.md`).

## Phase 2: sign-in and sync, against a local Firebase

**Done.** Four edge cases were fixed in `sync.js` (see the end).

No Firebase account is needed: Google's emulators run on this computer.

1. Copy `sync.js`, `synccheck.mjs` and the `firebase/` folder to their places.
2. Run `node tools/synccheck.mjs`. It starts the emulators and two separate Chrome profiles as two devices, and stops them at the end.
3. Fix what fails, in the code or, with a reason, in the test.

**Facts that save time**
- Use `firebase-tools@13.35.1`, as in the script. It started with the Java 16 on this Mac. Current versions ask for Java 25.
- Ports 8080, 9099, 8766, 9381 and 9382 must be free. If the script is interrupted, look for leftovers with `lsof -nP -iTCP:8080 -iTCP:9099 -sTCP:LISTEN` and stop only those it started.
- Test sign-in uses `T2VSync.testSignIn("anna")`. It exists only when the config has `emulator: true`, which only the test's own server sets. **Never put `emulator` in the real config.**

**Check:** "all sync checks passed", twice in a row. It covers: first sign-in joins both sides, edits, deletions, quiz reset, offline and back, a second person on the same browser, clearing on sign-out, account deletion, and that others can't read, write or list the data.

## Phase 3: the account button and box

**Done**, in `assets/account.js`. **Changed** from the table below:
- "Remove them from this browser" asks for its second click in a view of its own.
- Signed out with status `offline` or `error`, the only button is "Reload and try again": a browser may remember a failed library load until the page is reloaded.
- "Sign out" in the `choose` view signs out at once and keeps the data.
- The signed-out view also says that what's already in the browser is added to the account.

Write `assets/account.js`. If `window.T2VSync` is missing, it does nothing.

**Button** (`button.acct-btn`, directly before `#theme-toggle`): round, 30 px, 40 px on touch screens. Signed out: a simple person outline, label "Sign in". Signed in: the first letter of the name, label "Account: <name>". A small dot shows trouble: amber for `offline` and `choose`, red for `error`. Say the state in `aria-label` too.

**Box** (`div.acct-box`, `role="dialog"`, under the button, at most 320 px wide). Reuse the look of `.hl-pop`, and `.btn`. It closes with Escape, a click outside, or the button; focus returns to the button.

Opening the box calls `T2VSync.load()`. "Continue with Google" stays disabled until the status is `ready`, and its click handler calls `T2VSync.signIn()` **directly**, with nothing awaited before it, or browsers block the window.

| `state.status` | Text | Buttons |
|---|---|---|
| `out`, `loading` | "Sign in to keep your highlights, notes and progress on all your devices." | Continue with Google (disabled) |
| `ready` | the same | Continue with Google |
| `choose` | "This browser has highlights or progress from another account. What should happen to them?" | "Add them to <email>" → `choose(true)` · "Remove them from this browser" → `choose(false)`, after a second click to confirm · Sign out |
| `syncing` | name, email, "Copying…" | Sign out |
| `ok` | name, email, "Up to date · 14:05" (from `state.last`) | Sync now · Sign out · Delete my account |
| `offline`, `error` | name, email | Try again (`sync()`, or `load()` if nobody is signed in) · Sign out |

- Show `state.message` under the text whenever it isn't empty, with `role="status"`.
- **Sign out** opens a second view: "Keep my data in this browser" → `signOut(false)`; "Remove it from this browser" → `signOut(true)`, with "choose this on a shared computer".
- **Delete my account** opens a second view: "This deletes your account here and the copy of your data in it. What's in this browser stays. Google will ask you to sign in once more." → "Delete" calls `T2VSync.deleteAccount()` **directly** in the click handler.
- A link to `privacy.html` at the bottom of the signed-out view. Build its address from the brand link, as `initNav` in `guide.js` does.

Styles go at the end of `assets/style.css`, with the existing tokens, in light and dark.

**Check:** add tests to `synccheck.mjs`: the box opens and closes, the button is disabled until `ready`, each status shows its row, both sign-out choices work, and at 375 px width the top bar causes no sideways scrolling, signed in and out (use the test server: the button doesn't appear on `file://`). Look at screenshots of the signed-out, signed-in and `choose` views in light, dark and phone width.

## Phase 4: the real Firebase project (owner, then model)

**Set up, except for the checks at the end of this phase.** Checked from outside: Google sign-in is on, `localhost` and the site's domain are authorized, strangers get 403, and clicking the button reaches Google's sign-in page. A real sign-in and a real copy haven't been seen yet. Notes from before the setup:
- In step 3, add `localhost` too if you want to try it from your own computer.
- With the config, give the model the contact address for the privacy page and the database region.
- The model also replaces `CONTACT-ADDRESS` in `privacy.html`, adds the region there, updates the README sentence "Your highlights, notes and progress stay in your browser", and runs `python3 -I tools/check.py .`.
- On the live site, only Chrome has been tested so far, so the Safari and Firefox check matters.

**Owner, in console.firebase.google.com.** Menu names may differ a little.
1. Create a project, for example "Evalcraft". Google Analytics: off. Stay on the free Spark plan; no card is needed.
2. Authentication → Sign-in method → turn on **Google**. Set the public name to "Evalcraft" and choose a support email. Readers can see both.
3. Authentication → Settings → Authorized domains → add the GitHub Pages domain, without `https://` or a path. Going by the repository's address it is `anuragupperwal.github.io`.
4. Firestore Database → create, **production mode**. Choose a region near most readers. **It can't be changed later.**
5. Firestore → Rules → paste `firebase/firestore.rules` → Publish.
6. Project settings → Your apps → Web app → register, without Hosting. Copy the config.

**Model:** put `apiKey`, `authDomain`, `projectId` and `appId` into `assets/sync-config.js`. Then the owner publishes the site.

**Check, by the owner on the live site,** with a laptop and a phone:
- [ ] Sign in on both; a highlight made on one appears on the other after a reload.
- [ ] Remove it on the phone; it disappears on the laptop and stays away.
- [ ] A quiz answer and a "done" tick arrive on the other device.
- [ ] Flight mode: highlighting works; it arrives after reconnecting.
- [ ] Safari and Firefox: sign-in works.
- [ ] A private window, signed out: everything works as before.
- [ ] A second Google account doesn't see the first one's data.
- [ ] "Delete my account" removes the user and the document in the console.

If sign-in says `auth/unauthorized-domain`, step 3 is missing or misspelt.

## Phase 5: words and the privacy page

**Done, with changes.** `privacy.html` is written, with the contact address and the region filled in. It also says that sign-in details are processed in the United States, as Firebase Authentication runs only there. Steps 2–4 were **not** done as edits: `account.js` rewords the "saved in this browser" sentences and adds the privacy links when the page runs, and only while sync is on. So nothing claims an account before there is one, and no chapter was edited. The check `grep "this browser only"` below therefore still finds matches, as it should. `check.py` also fails now if sync is on while the contact address is missing, or if `emulator` is in the config.

1. `privacy.html`, same head and top bar as `highlights.html`. Plain language, one short paragraph each: signing in is optional; what is stored (name, email and account ID from Google; highlighted text, notes, quiz answers, progress); where (Google Firebase, with the chosen region); what for (only to show it on your devices; no ads, no analytics, no selling); who can see it (you, and technically the site's owner as administrator; so don't put secrets in notes); how to delete it; a contact address **from the owner: ask, don't invent one**; the date. This is a plain notice, not legal advice: the owner should check what the law requires for their readers.
2. In all 22 or more chapters and in the skeleton in `docs/STUDY_GUIDE_PLAYBOOK.md`, replace "Saved in this browser only. It updates the count on the guide's home page." with "Saved in this browser, and in your account if you sign in. It updates the count on the guide's home page."
3. `highlights.html`, footer: "Highlights are saved in this browser, and in your account if you sign in. Without an account, clearing the site's data deletes them, so use Export now and then to keep a copy. Import adds the highlights from such a file to the ones you already have."
4. Link the privacy page in the footers of `index.html` and `highlights.html`. Add it to the `extra` files in `tools/check.py`.

Publish the privacy page **together with or before** the filled-in config, not after.

**Check:** `check.py` 0 findings, `chain.py` OK, `grep -r "this browser only" chapters` finds nothing, phone width fine.

## Phase 6: records

**Done.**

- `PROGRESS.md`: shared files, the two new checks, a log line.
- `docs/STUDY_GUIDE_PLAYBOOK.md` §6.5: sync in three lines, and the new storage key `t2v-sync` in the list of keys to rename.
- `docs/DISCUSSION_LOG.md`: what was built, tested and not tested. Set the status at the top of this file to "built".

## Known limits, accepted

- "Later" is judged by each device's clock. A device with a wrong clock can win a conflict it should lose.
- One document holds up to about 900 KB: roughly 1,500 average highlights (an estimate). After that the account says it's full; the browser keeps working.
- Highlights belong to the address of the site. Ones made on the local copy reach the account through Export and Import on the live site.
- All GitHub Pages sites under the same user name share one browser storage. Only publish code you trust there.
- An open page doesn't update live. It catches up on a reload, or on returning to the tab after a minute.
- Google may refuse sign-in inside the built-in browser of other apps. Opening the page in a normal browser solves it.

**Later, if ever needed:** App Check against abuse, other sign-in methods, live updates.

## To switch it off

Empty `apiKey` in `assets/sync-config.js` and publish. The button disappears, and every reader's data stays in their browser.

## Sources, read on 2026-12-29

Firebase documentation: pricing; Firestore quotas; API keys; Google sign-in on the web; best practices for redirect sign-in; alternative web setup; emulator installation. That new projects don't authorize `localhost` by default came from a search result. Console menu names and the note on built-in browsers are from memory.

## What the build added (2026-12-31)

**Sign-in window.** On desktop browsers Firebase loads a helper frame only after the click. In tests the window opened 1.6–3.2 s after the click, close to where Chrome blocks it. `sync.js` now loads the frame before the button is enabled, for readers who are signed out, and the window opens in 2 ms. This relies on an internal Firebase name (`_shouldInitProactively`): check it when changing the library version.

**Fixed in `sync.js`, beyond the draft**
- Signing out with "remove" while offline did nothing and didn't say why.
- After another tab signed out and cleared the browser, an open page could put the data back.
- Signing out during a sync could show a false error.
- Changes made while signed out got the time of the next sync, not the time they were made.
- Closing Google's window during account deletion showed an error code.

**One more rule that must stay true:** 6. A page whose browser was cleared by another tab writes nothing into it or into the account.

**Checks.** `node tools/synccore.test.mjs` (16 tests) and `node tools/synccheck.mjs` (56 checks, including the account box, the real sign-in window against the emulator, narrow screens and "switched off"). `SHOTS=<folder>` saves screenshots. Port 9384 and 9383 are used besides those listed in Phase 2.

**Not tested:** the real Firebase service, Safari, Firefox, a real phone. The second Google sign-in before account deletion is skipped on the emulator.

**The drafts** in `docs/sync/drafts/` are the versions from before the build. The files in `assets/`, `tools/` and `firebase/` are the current ones: don't copy the drafts over them.

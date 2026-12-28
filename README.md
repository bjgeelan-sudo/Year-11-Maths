# Year 11 General Maths Tutor

VCE General Mathematics Units 1 and 2.

## What is here
- `maths-tutor-app.zip` / `app/`: the installable web app.
- `general-practice-paper.html` and `general-practice-paper-B.html`: two full practice papers with solutions. Open in a browser and print; solutions start on their own page.
- `general-summary-sheets.html`: formulas and methods for every topic, for printing or copying into bound notes.
- `TUTOR-AGENT.md`: tutor instructions to paste into an AI assistant.
- `src/`: content and code. Rebuild with `python src/build.py`.

## Put it on a phone
The app needs to be hosted at an `https://` address once. Opening the file straight from phone storage is unreliable, especially on iPhone.

1. Unzip `maths-tutor-app.zip`.
2. Upload the folder to a static host, for example Netlify Drop (drag and drop) or GitHub Pages. An adult should own the hosting account. Anyone with the address can open the app.
3. Open the address on the phone.
   - iPhone (Safari): Share, then Add to Home Screen.
   - Android (Chrome): menu, then Install app or Add to Home screen.

After the first visit it should work offline. Offline use and installing have not been tested on a real phone.

On a computer you can simply double-click `app/index.html`.

## Limits
- The hosted app has no live AI chat. Its Tutor tab gives instructions to copy into an assistant.
- Progress stays on one device and browser. Use Plan & tips, then Back up, to move it.
- Notes and questions were written by AI. No teacher has reviewed them.

# 🎀 First Birthday Invitation

A digital first birthday invitation hosted on **GitHub Pages**. RSVPs are saved to a **Google Sheet**, which you can download as Excel at any time.

- Envelope-opening intro, teddy bear and cake illustration, floating balloons, confetti
- Countdown, party details, photo gallery, a note from the parents, and a map with directions links
- RSVP form with a personalised thank-you and add-to-calendar buttons
- Duplicate protection: a guest can update their own reply from the same device, but a second reply under the same name from another device is refused
- Music-box "Happy Birthday" with a play/pause button (off until the guest presses play)
- Mobile-first, no build step, no dependencies

## 1. Personalise

Edit **[`docs/js/config.js`](docs/js/config.js)**: name, date, venue, dress code, reminders, photos, the parents' note, colours and music. Put photos in `docs/images/`.

For the link preview shown in WhatsApp/Messenger, edit the `og:` tags at the top of `docs/index.html`.

## 2. Connect the Google Sheet (about 5 minutes)

Follow the steps at the top of [`google-apps-script/Code.gs`](google-apps-script/Code.gs), then paste the web-app URL into `config.js` → `rsvp.googleScriptUrl`.

Each reply becomes a row: **Name · Attending · Guests · Birthday wishes · First replied · Last updated**. To get an Excel file: **File → Download → Microsoft Excel (.xlsx)**.

Until the URL is set, the site runs in **preview mode**: replies are kept only in the visitor's browser, and a notice appears above the form.

## 3. Publish on GitHub Pages

1. Push this folder to a GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, pick **Deploy from a branch**, choose your branch (e.g. `main`) and the **`/docs`** folder, then **Save**.
4. After a minute, the site appears at `https://<your-username>.github.io/<repo-name>/`.

> On a free GitHub plan the repository must be public, so anyone can see the files, including the party details in `config.js`. The Google Sheet with your guests' replies stays private to your Google account.

## Preview locally

Open `docs/index.html` in a browser. Once the Google Sheet URL is set, test replies made locally also go into the Sheet. Delete those rows before sending the link.

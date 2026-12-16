# Species bookmark website

**Live site:** https://pradeeshwarrj.github.io/sample-brand/  
**Short QR links:** https://pradeeshwarrj.github.io/sample-brand/q/B001/ and so on.

> This site currently lives in a personal account. Before printing QR codes, decide on the permanent address: renaming the account or this repository would break printed codes. Moving to a brand organization or a custom domain first is safer (see below).

Every bookmark has a QR code that opens a page for its species: sound with a live spectrogram, photos, where and when to see it, size, look-alikes, fun facts, a quiz and a collection stamp. Pages are edited in a web form, so no coding is needed after setup.

**How it fits together:** you edit in **Pages CMS** → it saves to this GitHub repository → **GitHub Actions** builds the site with **Hugo** → it goes live on **GitHub Pages** about a minute later.

---

## One-time setup (about 30 minutes)

### 1. Create a GitHub organization for the brand
1. Sign in to GitHub and go to **github.com/organizations/plan**, then choose **Free**.
2. Use the brand name as the organization name, e.g. `leaflinebookmarks`. It becomes part of your permanent address: `https://leaflinebookmarks.github.io/`.

> Never rename or delete this organization or repository once QR codes are printed.

### 2. Create the repository and upload these files
1. In the organization, choose **New repository** and name it exactly `<organization>.github.io`, e.g. `leaflinebookmarks.github.io`. Make it **Public**.
2. Upload every file in this folder, including the hidden `.github` folder and the `.pages.yml` file. The easiest way is from a computer terminal:
   ```
   cd bookmark-site
   git init -b main
   git add .
   git commit -m "First version of the site"
   git remote add origin https://github.com/<organization>/<organization>.github.io.git
   git push -u origin main
   ```
   (GitHub Desktop also works: **File → Add local repository**, then **Publish**.)

### 3. Turn on GitHub Pages
1. In the repository, open **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Open the **Actions** tab. When "Build and publish site" shows a green tick, the site is live.

### 4. Put in your brand details
Open `hugo.toml` (in GitHub or in the editor under **Site settings**) and change the lines marked ★:
- `baseURL`: your address, e.g. `https://leaflinebookmarks.github.io/`
- `title`: the brand name
- `tagline`, `shopURL`, `email`

### 5. Connect the web editor
1. Go to **app.pagescms.org** and sign in with GitHub.
2. Install the Pages CMS GitHub app on your organization when asked, and allow access to the site repository.
3. Open the repository. You will see **Species**, **Brand pages**, **Home page text** and **Site settings**.
4. To let others edit (a translator, a colleague), invite them by email from the editor's **Collaborators** page.

The free plan of Pages CMS covers everything this site needs.

---

## Adding a species

1. In the editor, open **Species → Add an entry** (English).
2. Fill in the form. Every field has help text. Points to remember:
   - **Short code:** one letter for the group and three digits (B = birds, L = butterflies and moths, P = plants, M = mammals, R = reptiles, A = amphibians, I = other insects). Use the next free number. **Never change a code after printing.**
   - **Photos and sounds:** upload them with the field's upload button. Fill in the creator and licence for every item; the credit lines are written automatically. Never use media with a **NC** (non-commercial) licence.
   - **Where and when:** add one row per region and tick the months for breeding, wintering and migration.
   - **GBIF taxon key** (optional): the number at the end of the species page on gbif.org. It adds a live occurrence map.
   - **Quiz:** "Number of the correct option" counts from 1.
3. Leave **Draft** ticked while you work. Save.
4. When the page is ready, untick **Draft** and save. It is live about a minute later.
5. For Hindi, switch the language to हिन्दी in the editor and fill in the text fields only (name, introduction, facts, description, quiz). Anything you leave empty is taken from the English page automatically, so photos and sounds only need uploading once.

### Media tips
- Photos: JPEG, about 2000 px wide. The site makes small, fast versions automatically.
- Sounds: MP3, 20–60 seconds, around 128 kbps.
- Videos: put them on YouTube and add the link in the description.

---

## QR codes

- **Short links:** every species with a code gets a permanent link, `https://<organization>.github.io/q/B001/`. It opens the page in the reader's language (Hindi phones get the Hindi page when one exists), and you can rename pages later without reprinting.
- **Quick print sheet:** open `https://<organization>.github.io/qr-codes/` and print it.
- **Print-quality SVG files for the printer:** run `pip install segno pyyaml`, then `python tools/make_qr.py https://<organization>.github.io`. The SVGs appear in `qr-svg/`.
- Print codes at least 2 × 2 cm, with the short link written underneath, and test every code on an Android phone and an iPhone before a print run.

---

## Before launch: checklist
- [ ] Replace the Indian Pitta placeholders: synthesised calls → real recordings, illustrations → real photos.
- [ ] Have the facts checked by an expert, and add their name as reviewer.
- [ ] Have a native speaker check the Hindi text.
- [ ] Untick **Show "sample page" note** on each species.
- [ ] Put in the real shop link and email in `hugo.toml`.
- [ ] Optional: create a free GoatCounter account and put its code in `hugo.toml` to see which bookmarks get scanned.

---

## Adding a language later
1. In `hugo.toml`, add a block under `[languages]`, e.g. `[languages.ta]` with `languageName = "தமிழ்"` and `weight = 3`.
2. Copy `i18n/en.yaml` to `i18n/ta.yaml` and translate the right-hand side of each line.
3. In `.pages.yml`, add the language under `i18n → locales`.

## Moving to your own domain later
Buy the domain, then in **Settings → Pages → Custom domain** enter it and follow GitHub's DNS steps. Update `baseURL` in `hugo.toml`. GitHub forwards the old github.io address, so printed QR codes keep working.

## For developers
- Hugo 0.152.2 extended. Run `hugo server` to preview at http://localhost:1313/.
- Template: `layouts/species/page.html`; styles: `assets/css/main.css` (the pastel colours are at the top); interactions: `assets/js/species.js`.
- Short-link redirects are generated in `layouts/_partials/qr-redirects.html`.
- Translations fall back field by field to English (`layouts/_partials/sp.html`).

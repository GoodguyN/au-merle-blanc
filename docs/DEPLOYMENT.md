# ============================================================
# DEPLOYMENT.md — Hostinger Deployment & Optimization Guide
# Au Merle Blanc Website
# ============================================================

## 1. Pre-Deployment Checklist

### Generate Favicon Files
The SVG logo is used as favicon. Generate these from your logo:
- `assets/images/favicon-16x16.png` (16x16)
- `assets/images/favicon-32x32.png` (32x32)
- `assets/images/apple-touch-icon.png` (180x180)

**Tool:** https://realfavicongenerator.net/ — upload the SVG and download the package.

### Verify All Images Exist
```powershell
# Check all referenced images exist
Get-ChildItem -Recurse -Include *.jpg,*.png,*.svg,*.webp -Path "assets/images" | Measure-Object
# Should be 55+ images
```

---

## 2. Minification (Production Build)

For maximum performance, minify CSS and JS before uploading.

### Option A: Online Tools (No Build Step)
- **CSS:** https://cssminifier.com/ — paste each CSS file, download minified version
- **JS:** https://javascript-minifier.com/ — paste each JS file, download minified version
- **HTML:** https://www.toptal.com/developers/html-minifier — paste each HTML file

### Option B: Node.js Build Script
```bash
# Install dependencies
npm install -g html-minifier-terser clean-css-cli terser

# Minify CSS (combine + minify)
cleancss -o css/style.min.css \
  css/variables.css css/base.css css/components.css \
  css/layout.css css/animations.css css/responsive.css

# Minify page-specific CSS
cleancss -o css/pages/home.min.css css/pages/home.css
cleancss -o css/pages/carte.min.css css/pages/carte.css
# ... etc for each page CSS

# Minify JS
terser js/config.js js/components.js js/nav.js \
  js/animations.js js/main.js -o js/app.min.js -c -m

# Minify HTML (run per file)
html-minifier --collapse-whitespace --remove-comments \
  index.html -o index.min.html
```

### Option C: Gulp/Webpack (Recommended for Frequent Updates)
Create a `gulpfile.js` for automated minification. See:
https://gulpjs.com/docs/en/getting-started/quick-start

### CSS Files to Minify
```
css/variables.css       → Keep unminified (design tokens)
css/base.css            → Minify
css/components.css      → Minify
css/layout.css          → Minify
css/animations.css      → Minify
css/responsive.css      → Minify
css/pages/home.css      → Minify
css/pages/carte.css     → Minify
css/pages/histoire.css  → Minify
css/pages/galerie.css   → Minify
css/pages/contact.css   → Minify
css/pages/reserve.css   → Minify
css/pages/calendrier.css → Minify
css/pages/actualites.css → Minify
```

### JS Files to Minify
```
js/config.js       → Keep unminified (client edits this)
js/components.js   → Minify
js/nav.js          → Minify
js/animations.js   → Minify
js/main.js         → Minify
js/menu.js         → Minify
js/gallery.js      → Minify
js/reserve.js      → Minify
js/reviews.js      → Minify
js/announcements.js → Minify
js/calendar.js     → Minify
```

### Update HTML to Use Minified Files
Replace CSS/JS references in each HTML file:
```html
<!-- Before -->
<link rel="stylesheet" href="css/base.css">
<script src="js/main.js"></script>

<!-- After -->
<link rel="stylesheet" href="css/base.min.css">
<script src="js/main.min.js"></script>
```

---

## 3. Image Optimization

### Convert to WebP
Convert all JPG/PNG images to WebP for 25-35% smaller files:
```bash
# Install: npm install -g cwebp
# Batch convert
for %f in (*.jpg) do cwebp -q 80 "%f" -o "%~nf.webp"
```

### Add `<picture>` Elements (Optional)
For browsers that don't support WebP:
```html
<picture>
  <source srcset="image.webp" type="image/webp">
  <img src="image.jpg" alt="..." loading="lazy" width="1200" height="800">
</picture>
```

### Lazy Loading
Images below the fold should have `loading="lazy"`. Hero images should have `loading="eager"`.

Currently, only 4 hero images have explicit `loading="eager"`. The remaining 26 images need `loading="lazy"` added to their `<img>` tags.

---

## 4. Hostinger Deployment

### Step 1: Upload Files
1. Log in to Hostinger hPanel
2. Go to **File Manager** → `public_html/`
3. Upload ALL files maintaining the folder structure:
   ```
   public_html/
   ├── index.html
   ├── .htaccess
   ├── robots.txt
   ├── sitemap.xml
   ├── manifest.json
   ├── browserconfig.xml
   ├── css/
   ├── js/
   ├── data/
   └── assets/
       └── images/
   ```

### Step 2: Set Permissions
- Folders: `755`
- Files: `644`
- `.htaccess`: `644`

### Step 3: SSL Certificate
1. hPanel → **SSL** → **Install Let's Encrypt**
2. Enable **Force HTTPS**

### Step 4: Verify Deployment
- [ ] https://www.aumerleblanc.fr loads correctly
- [ ] All pages load (check each)
- [ ] Images load
- [ ] Forms work (reservation, contact, review)
- [ ] Calendar and announcements load JSON data
- [ ] Mobile responsive works
- [ ] Loading screen appears and disappears

### Step 5: Test SEO
- [ ] Google Search Console → Submit sitemap: `https://www.aumerleblanc.fr/sitemap.xml`
- [ ] Rich Results Test: https://search.google.com/test/rich-results
  - Paste `https://www.aumerleblanc.fr/` — should detect Restaurant schema
- [ ] Open Graph Debugger: https://developers.facebook.com/tools/debug/
  - Paste `https://www.aumerleblanc.fr/` — should show correct preview
- [ ] Twitter Card Validator: https://cards-dev.twitter.com/validator
- [ ] PageSpeed Insights: https://pagespeed.web.dev/

### Step 6: Google Analytics (Optional)
Add before `</head>` in all pages:
```html
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

---

## 5. Post-Deployment SEO

### Google Search Console
1. Go to https://search.google.com/search-console
2. Add property: `https://www.aumerleblanc.fr`
3. Verify via HTML file upload or DNS TXT record
4. Submit sitemap

### Google Business Profile
- Claim/update: https://business.google.com
- Ensure NAP (Name, Address, Phone) matches the website

### Bing Webmaster Tools
- Submit: https://www.bing.com/webmasters
- Submit sitemap: `https://www.aumerleblanc.fr/sitemap.xml`

---

## 6. Performance Benchmarks

Target scores on PageSpeed Insights:
- **Performance:** 90+
- **Accessibility:** 95+
- **Best Practices:** 95+
- **SEO:** 100

Key metrics:
- **LCP (Largest Contentful Paint):** < 2.5s
- **FID (First Input Delay):** < 100ms
- **CLS (Cumulative Layout Shift):** < 0.1

---

## 7. Content Updates

### To update menu prices:
Edit `data/menu.json` — change `price` field on each item.

### To update announcements:
Edit `data/announcements.json` — add/remove entries, set `expiry` dates.

### To update events:
Edit `data/calendar.json` — add/remove events.

### To update reviews:
Edit `data/reviews.json` — add/remove reviews.

### To change colors/fonts:
Edit `css/variables.css` — modify CSS custom properties.

### To change restaurant info:
Edit `js/config.js` — update `RESTAURANT` object.

---

## 8. Backup Strategy

### Before Any Update
1. Download entire `public_html/` via FTP or File Manager
2. Keep a local copy in version control (Git)

### Automated Backups
Hostinger provides weekly backups. Enable in hPanel → **Backups**.

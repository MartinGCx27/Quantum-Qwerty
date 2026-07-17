# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Quantum Qwerty is a professional web development company website built with Django 4.2. It is a marketing/landing site with a contact form, services showcase, and animated UI.

## Commands

Activate the virtual environment before running any Django commands:
```powershell
.\qqvenv\Scripts\Activate.ps1
```

Run the development server:
```
python manage.py runserver
```

Apply database migrations:
```
python manage.py migrate
```

Create new migrations after model changes:
```
python manage.py makemigrations
```

Collect static files for production:
```
python manage.py collectstatic
```

Run tests:
```
python manage.py test core
```

## Environment Variables

The project uses `django-environ` and reads from a `.env` file in the project root. Required variables:

| Variable | Description |
|---|---|
| `SECRET_KEY` | Django secret key |
| `DEBUG` | True/False |
| `ALLOWED_HOSTS` | Comma-separated hostnames |
| `DB_NAME`, `DB_USER`, `DB_PASSWRD`, `DB_HOST`, `DB_PORT` | MySQL connection (production) |
| `RECAPTCHA_SITE_KEY`, `RECAPTCHA_SECRET_KEY` | Google reCAPTCHA v2 keys |
| `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD` | Gmail SMTP credentials |
| `RECIPIENT_EMAIL` | Where contact form emails are delivered |
| `BASE_URL` | Site base URL (defaults to `http://localhost:8000`) |

For local development, the project uses `db.sqlite3` but settings.py is configured for MySQL by default — override `DB_*` vars or change the `DATABASES` setting locally.

## Architecture

### Django Structure

- `Quantum_qwerty/` — project config: `settings.py`, root `urls.py`, `wsgi.py`, `asgi.py`
- `core/` — the single Django app containing all site logic
  - `models.py` — one model: `Contact` (stores contact form submissions with `status_contact` and `seen_contact` fields for CRM-style tracking)
  - `forms.py` — `FormContact` (ModelForm wrapping `Contact`)
  - `views.py` — function-based views; `contactUs` handles AJAX POST + reCAPTCHA validation + email via Gmail SMTP
  - `urls.py` — routes for index, contactUs, aboutUs, services, and error pages
  - `admin.py` — `Contact` model is NOT registered in admin (intentional or pending)

### Templates

All templates live in `core/Templates/`. There is no Django template inheritance (`{% extends %}`). Each page is a standalone HTML file.

The homepage (`index.html`) composes its sections via `{% include %}`:
- `includes/home/hyper-jump.html` — hero/intro section
- `includes/home/about-us.html`
- `includes/home/services.html`
- `includes/home/challenges.html`
- `includes/home/slider.html`
- `includes/analytics-tag.html` — Google Analytics tag (included in `<head>`)

The `services.html` page similarly uses `includes/OurServices/animation.html` and `includes/OurServices/content.html`.

### Static Files

- `static/css/` — per-page stylesheets; `main.css` is the global stylesheet loaded on every page
- `static/js/` — vanilla JS modules, no bundler
- `static/img/` and `static/font/` — assets
- `staticfiles/` — output of `collectstatic` (served by WhiteNoise in production)

**Key JS files:**
- `qq-functions.js` — ES module exporting `animationsScroll` (IntersectionObserver-based scroll animations using Animate.css) and `NavbarManager` (navbar color/logo swap on scroll). Imported by `scroll-section-index.js` and `scroll-section-services.js`.
- `gooey_challenges.js` — Three.js + GSAP hover effects on challenge cards
- `challenges.js` — touch event handling for challenge card buttons
- `scroll-snake.js` — animates the SVG snake path on scroll
- `gooey.js` — drives the gooey SVG filter in the footer
- `bubbles.js` — footer bubble animations
- `hyper-jump.js` — hero section entrance animation

Frontend CDN dependencies: Bootstrap 5.3.6, Bootstrap Icons, Animate.css, AOS, Three.js r128, GSAP 3.12.5.

### Contact Form Flow

1. User submits form → AJAX POST with `X-Requested-With: XMLHttpRequest` header
2. `contactUs` view validates `FormContact`, then verifies reCAPTCHA token with Google
3. On success: saves `Contact` instance to DB, sends email via Gmail SMTP to `RECIPIENT_EMAIL`
4. Returns JSON `{success: true/false}` — JS handles redirect or error display

### Deployment Notes

- WhiteNoise is configured for production static file serving (`CompressedManifestStaticFilesStorage`)
- `CSRF_TRUSTED_ORIGINS` is set to `https://quantumqwerty.com`
- `CSRF_COOKIE_SECURE` and `SESSION_COOKIE_SECURE` are `True` (require HTTPS in production)

# Portfolio

Studentski portfolio Petra Komšića, studenta kompjuterskih nauka na PMF-u u Sarajevu.

**Stranica:** https://petarkomsic.github.io/Portfolio/ ([English](https://petarkomsic.github.io/Portfolio/en.html))

HTML, CSS i JavaScript s Canvasom, bez frameworka. Za skrolanje koristi [Lenis](https://github.com/darkroomengineering/lenis).

Dizajn je inspirisan stranicom [henrynorthington.com](https://www.henrynorthington.com/), koju je dizajnirao i napravio Mason Pajunas. Kod, crteži i animacije su napravljeni za ovu stranicu uz pomoć AI-ja (Claude).

## Izmjene

- Svaka izmjena teksta ide i u `index.html` i u `en.html`.
- Poslije izmjene `.js` fajlova treba ponovo složiti `skripta.js` i `404.js`:

```sh
npm install
npm run build
```

Tekst je u fontu Inter Tight, a pikselni fontovi su napravljeni od njega (`fontovi/napravi-font.py`). Inter Tight i Redaction su pod OFL licencom, a licence su u folderu `fontovi`. Lenis je pod MIT licencom (`LICENCA-lenis.txt`).

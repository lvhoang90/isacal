# ISA Calculator · ISACAL 990VN PLUS

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25082346.svg)](https://doi.org/10.5281/zenodo.25082346)

**English** · [Tiếng Việt](README.vi.md)

Handheld-calculator emulators and a computer algebra system (CAS) that run directly in the browser, with nothing to install.
Live app: <https://cal.isavietnam.app> (choose English in the language menu) · About ISACAL 990VN PLUS: <https://cal.isavietnam.app/en/isacal-990>

Author: **Lương Việt Hoàng**. Free software under the **GNU General Public License, version 3 or later** (GPL-3.0-or-later); see [LICENSE](LICENSE).
Third-party libraries and fonts keep their own licences; see [NOTICE.md](NOTICE.md).

## Features

- 18 handheld-calculator models with key-by-key operation, including **ISACAL 990VN PLUS**, a CAS calculator for university study and research: symbolic computation, arbitrary precision up to 1000 digits, constant recognition (integer relation / PSLQ), differential equations, Laplace transforms, 2D and 3D graphs.
- An optional **SymPy extension core** for ISACAL (off by default). When the user turns it on, the browser downloads Pyodide and SymPy and uses them for problems the native ISACAL core cannot solve.
- Mathematical scratch paper, a formula handbook for mathematics, physics, chemistry and biology, practice problem banks, mock exams and online classes.
- Chemical equation balancer with exact integer coefficients (the element-balance system is shown; equations that cannot be balanced, or that balance in more than one independent way, are reported as such).
- Sharing of graphs, balanced equations and AI solutions by link or QR code (QR images can be downloaded for printing).
- User interface in Vietnamese, English, Chinese and several other languages.

## Running locally

This is a static website. Serve it with any static web server, for example:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` directly through `file://` does not work for the CAS, because browsers block Web Workers there; serve it over `http`.

The ISACAL question banks (`ngan-hang/`) and the public question library pages are content, not code, and are **not in this repository**; the study-suggestion feature reports that a bank could not be loaded. Features that need a separate server are also **not in this repository**: the AI solver (`/api/giai`), classes and accounts (`/api/lop`, `/api/gv`) and the admin pages. Without that server these features report a connection error; everything else still works.

## Repository layout

| Path | Contents |
|---|---|
| `index.html` | Main application (interface, calculator models, ISACAL CAS core) |
| `mod/` | Modules loaded on demand: ISACAL strong core, handbook, 3D graphs, fx-9860GIII, classes, practice, study suggestions (`goi-y.js`), chemical equation balancer (`can-bang-hoa.js`), link and QR sharing (`chia-se.js`), SymPy bridge (`loi-sympy.py`) |
| `kiem-thu/cas-990/loi-manh/` | **Source code** of `mod/loi-manh.js` and its test suite. `node dong-goi.js` rebuilds `mod/loi-manh.js`; run each `*.test.js` with `node` to test |
| `kiem-thu/cas-990/` | `bai-bay.js`: 189 hard ISACAL 990 problems with answers checked against mpmath/SymPy (`node kiem-thu/cas-990/bai-bay.js`) |
| `kiem-thu/thiet-bi/` | Browser interface tests (Playwright, Chromium) |
| `vendor/` | Third-party libraries (nerdamer, math.js, Compute Engine) with their licences |
| `i18n/` | Interface translations |
| `*.html` (except `index.html`), `en/`, `anh-isacal-990/` | Introduction and guide pages (Vietnamese and English) |
| `tao_*.py` | Generators for the introduction and guide pages and `sitemap.xml` |
| `sw.js`, `manifest.webmanifest`, `icons/` | Installable web app, works offline |

## Automated tests

`.github/workflows/kiem-thu.yml` runs on every push to `main` and every pull request: checks that `mod/loi-manh.js` is exactly the build of its source files, type-checks the JSDoc-annotated modules (`tsc -p kiem-thu/cas-990/loi-manh`), runs every core module test, the 189 hard problems and two interface tests. A fuller run, with all interface tests, runs nightly.

File and identifier names are in Vietnamese (for example *loi-manh* = strong core, *kiem-thu* = tests, *tao* = generate).

## Donations

The public release leaves the donation account details empty (`const TK` in `index.html`). You can support the author at <https://cal.isavietnam.app>.

## Citation

If you use ISA Calculator in research, please cite it using [CITATION.cff](CITATION.cff) (the *Cite this repository* button on GitHub).
DOI for all versions (always resolves to the latest): [10.5281/zenodo.25082346](https://doi.org/10.5281/zenodo.25082346). Version v1.5.0: [10.5281/zenodo.25184008](https://doi.org/10.5281/zenodo.25184008). Version v1.0.0: [10.5281/zenodo.25082347](https://doi.org/10.5281/zenodo.25082347).

## Contact

Author: Lương Việt Hoàng, email <luongviethoang.hcm@gmail.com>. For bug reports and suggestions, please open an *Issue* on GitHub.

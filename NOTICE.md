# Third-party components

**English** · [Tiếng Việt](NOTICE.vi.md)

ISA Calculator · ISACAL 990VN PLUS — Copyright (C) 2026 Lương Việt Hoàng, GPL-3.0-or-later.
The components below were not written by the author and keep their own licences. All of them may be distributed together with this program under GPL-3.0.

## Bundled in this repository

| Component | Version | Licence | Location |
|---|---|---|---|
| nerdamer | 2.1.0 | Apache-2.0 | `vendor/nerdamer-2.1.0.min.js`, licence `vendor/LICENSE-nerdamer.md` |
| math.js | 15.3.0 | Apache-2.0 | `vendor/mathjs-15.3.0.min.js`, licence `vendor/LICENSE-mathjs.txt` |
| Compute Engine (CortexJS) | 0.215.0 | MIT | `vendor/compute-engine-0.215.0/`, licence `vendor/compute-engine-0.215.0/LICENSE` |
| qrcode-generator (Kazuhiko Arase) | 1.4.4 | MIT | `vendor/qrcode-generator-1.4.4.js`, licence `vendor/LICENSE-qrcode-generator.txt` |
| KaTeX fonts (KaTeX_Main, KaTeX_Math) | 0.16.22 | MIT | embedded in `index.html` under the font name "LM Math"; <https://github.com/KaTeX/KaTeX/blob/main/LICENSE> |

## Downloaded by the browser when the user turns on the extension core (not in this repository)

| Component | Version | Licence | Source |
|---|---|---|---|
| Pyodide | 0.29.5 | MPL-2.0 | <https://cdn.jsdelivr.net/pyodide/v0.29.5/full/> |
| SymPy | 1.13.3 | BSD-3-Clause | Pyodide package |
| mpmath | 1.3.0 | BSD-3-Clause | Pyodide package (required by SymPy) |

## External services the application calls

- `img.vietqr.io`: bank-transfer QR codes in the donation dialog (only when account details are filled in).
- `accounts.google.com`: optional Google sign-in.
- `cal.isavietnam.app/api/...`: AI solver and classes (the server is not part of this repository).

Apache-2.0, MIT, BSD-3-Clause and MPL-2.0 all allow distribution together with a program licensed under GPL-3.0.
This notice is for convenience only; the binding terms are the original licence texts of each component.

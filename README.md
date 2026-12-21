# pdf-bates-audit

Zero-dependency Node.js CLI for legal discovery and litigation teams to verify sequential Bates numbering ranges, catch skipped numbers or duplicate Bates stamps, and flag unstripped `/Author` / `/Producer` metadata or multi-revision `%%EOF` history before opposing-counsel production.

- **Web Workbench (Bates Numbering PDF)**: [https://www.pdffields.com/bates-numbering-pdf](https://www.pdffields.com/bates-numbering-pdf)
- **Web Workbench (Scrub PDF Metadata)**: [https://www.pdffields.com/remove-pdf-metadata](https://www.pdffields.com/remove-pdf-metadata)
- **License**: MIT (100% local, zero network calls, zero npm dependencies)

## Usage

```bash
node bin/pdf-bates-audit.mjs production-vol01.pdf --prefix ACME-
node bin/pdf-bates-audit.mjs production-vol01.pdf --prefix ACME- --json
```

## Testing

```bash
npm test
```

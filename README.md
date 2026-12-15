# Plainstack research website
Static HTML served from the repository root. Run python3 -m http.server 8000 for local preview. The existing Pages workflow deploys main. Source templates and English editorial copy are in _source/build.py. Run python3 _source/build.py from the repository root after editing. No production build or remote fonts required.

English uses root paths. Reserve /zh-hans/ and /zh-hant/ for reviewed translations. Translate content, labels and metadata, localise shared navigation and add reciprocal hreflang links before publishing those editions. Add new editorial entries using note(), with type, date, attribution, source and related direction. Distinguish proposed studies from results.

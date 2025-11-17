# Commands Chatbot (CSV-driven)

Simple local chatbot that reads `keyword_commandsfianl.csv` and returns relevant commands when you query.

Run locally:

1. Create a virtualenv and install dependencies:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

2. Start the app:

```bash
python app.py
```

3. Open http://localhost:5000 in your browser and ask queries like `get` or `commands for get`.

Notes:
- The app expects `keyword_commandsfianl.csv` to be in the same folder as `app.py`.
- Matching uses exact, substring, fuzzy (difflib), and fallback search over commands text.
- Frontend uses only HTML/CSS/JS and calls `/api/query?q=...`.

Next ideas (optional): deploy as a container, add improved NLP matching, or provide downloadable results.

from flask import Flask, request, jsonify, send_from_directory
import csv
import os
from difflib import get_close_matches

APP_DIR = os.path.dirname(os.path.abspath(__file__))
CSV_PATH = os.path.join(APP_DIR, 'keyword_commandsfianl.csv')

def load_data(path=CSV_PATH):
    data = {}
    if not os.path.exists(path):
        return data
    with open(path, encoding='utf-8', newline='') as f:
        reader = csv.DictReader(f)
        for row in reader:
            key = (row.get('Keyword') or '').strip()
            cmds = row.get('Commands') or ''
            # split commands into lines and strip
            lines = [ln.strip() for ln in cmds.splitlines() if ln.strip()]
            data[key.lower()] = lines
    return data

app = Flask(__name__, static_folder='static', static_url_path='')
DATA = load_data()


@app.route('/')
def index():
    return send_from_directory('static', 'index.html')


@app.route('/api/query')
def query():
    q = request.args.get('q', '') or ''
    qv = q.strip().lower()
    if not qv:
        return jsonify({'error': 'empty query'}), 400

    # direct exact match
    if qv in DATA:
        return jsonify({'matches': [{'keyword': qv, 'commands': DATA[qv]}]})

    # try substring matching
    substring_matches = []
    for k, v in DATA.items():
        if k in qv or qv in k:
            substring_matches.append({'keyword': k, 'commands': v})

    if substring_matches:
        return jsonify({'matches': substring_matches})

    # fuzzy close matches by keyword (stricter)
    keys = list(DATA.keys())
    close = get_close_matches(qv, keys, n=5, cutoff=0.65)
    if close:
        return jsonify({'matches': [{'keyword': k, 'commands': DATA[k]} for k in close]})

    # Do NOT perform a permissive fallback search. If we couldn't find a
    # close keyword match, consider the query unrelated and prompt the user
    # to ask for OpenShift-related commands.
    return jsonify({
        'matches': [],
        'message': 'Please provide a query related to OpenShift commands (e.g. "get", "create", "oc logs").'
    })


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)

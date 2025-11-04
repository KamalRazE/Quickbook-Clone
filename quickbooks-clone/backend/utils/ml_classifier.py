# backend/utils/ml_classifier.py
import sys
import json
import requests

ML_URL = "http://localhost:5002"

def predict(descriptions):
    try:
        resp = requests.post(f"{ML_URL}/predict", json={"descriptions": descriptions}, timeout=5)
        if resp.ok:
            return resp.json().get("categories", ["Operating"] * len(descriptions))
    except Exception as e:
        print(f"ML service error: {e}", file=sys.stderr)
    # Fallback rule‑based
    RULES = {
        'COGS': ['amazon', 'supplier', 'inventory', 'wholesale', 'cost', 'purchase'],
        'Marketing': ['facebook', 'google', 'adwords', 'instagram', 'ads', 'promotion'],
        'Admin': ['office', 'software', 'subscription', 'zoom', 'utility', 'rent'],
    }
    def classify(d):
        d = d.lower()
        for cat, words in RULES.items():
            if any(w in d for w in words):
                return cat
        return 'Operating'
    return [classify(d) for d in descriptions]

if __name__ == '__main__':
    try:
        data = json.loads(sys.argv[1]) if len(sys.argv) > 1 else {}
        action = data.get('action', '')
        if action == 'predict':
            cats = predict(data.get('descriptions', []))
            print(json.dumps({"categories": cats}))
        else:
            print(json.dumps({"categories": ["Operating"]}))
    except Exception as e:
        print(json.dumps({"categories": ["Operating"]}))
        print(f"Error: {e}", file=sys.stderr)
# backend/utils/classifier.py
import sys
import json

RULES = {
    'COGS': ['amazon', 'supplier', 'inventory', 'wholesale', 'cost', 'purchase', 'raw material'],
    'Marketing': ['facebook', 'google', 'adwords', 'instagram', 'ads', 'promotion', 'sponsor'],
    'Admin': ['office', 'software', 'subscription', 'zoom', 'utility', 'rent', 'insurance'],
    'Travel': ['flight', 'hotel', 'uber', 'airbnb', 'travel'],
    'Equipment': ['laptop', 'computer', 'monitor', 'hardware']
}

def classify(desc):
    d = desc.lower()
    for cat, keywords in RULES.items():
        if any(k in d for k in keywords):
            return cat
    return 'Operating'  # fallback

if __name__ == '__main__':
    try:
        raw = sys.argv[1] if len(sys.argv) > 1 else '[]'
        descriptions = json.loads(raw)
        categories = [classify(d) for d in descriptions]
        print(json.dumps(categories))
    except Exception as e:
        print(json.dumps(['Operating'] * len(descriptions or [1])))
        sys.stderr.write(f"Error: {e}\n")
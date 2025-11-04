import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
import joblib
import os

# Simple rule-based
RULES = {
    'COGS': ['amazon', 'supplier', 'inventory', 'wholesale'],
    'Marketing': ['facebook', 'google ads', 'adwords', 'instagram'],
    'Admin': ['office', 'software', 'subscription', 'zoom'],
    'Other': []
}

def rule_based(description):
    desc = description.lower()
    for cat, keywords in RULES.items():
        if any(k in desc for k in keywords):
            return cat
    return 'Operating'

# ML fallback
MODEL_PATH = '/app/classifier_model.pkl'
vectorizer = TfidfVectorizer()
clf = MultinomialNB()

def train_model(transactions):
    global vectorizer, clf
    texts = [tx['description'] for tx in transactions if tx.get('category')]
    labels = [tx['category'] for tx in transactions if tx.get('category')]
    if len(texts) > 5:
        X = vectorizer.fit_transform(texts)
        clf.fit(X, labels)
        joblib.dump((vectorizer, clf), MODEL_PATH)

def predict_ml(description):
    if not os.path.exists(MODEL_PATH):
        return None
    vec, model = joblib.load(MODEL_PATH)
    X = vec.transform([description])
    return model.predict(X)[0]

def classify(description):
    rule = rule_based(description)
    if rule != 'Operating':
        return rule
    ml = predict_ml(description)
    return ml or 'Operating'
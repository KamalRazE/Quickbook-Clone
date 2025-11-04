# app.py
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Any
import io
import os
import joblib
import pandas as pd

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

# ---- PDF generation imports (keep your existing functions) ----
from generate_pdf import generate_pnl, generate_bs   # <-- make sure these return a file-like object

# ----------------------------------------------------------------
app = FastAPI()

# -------------------- ML Classifier -----------------------------
MODEL_PATH = "ml_classifier.pkl"


class TrainData(BaseModel):
    descriptions: List[str]
    categories: List[str]


class PredictData(BaseModel):
    descriptions: List[str]


def load_model():
    if os.path.exists(MODEL_PATH):
        return joblib.load(MODEL_PATH)
    else:
        return make_pipeline(TfidfVectorizer(), LogisticRegression())


model = load_model()


@app.post("/train")
async def train(data: TrainData):
    global model
    if len(data.descriptions) != len(data.categories):
        raise HTTPException(status_code=400, detail="Mismatched lengths")

    df = pd.DataFrame({"text": data.descriptions, "label": data.categories})
    X, y = df["text"], df["label"]

    model = make_pipeline(TfidfVectorizer(), LogisticRegression())
    model.fit(X, y)

    joblib.dump(model, MODEL_PATH)
    return {"status": "trained", "samples": len(X)}


@app.post("/predict")
async def predict(data: PredictData):
    global model
    predictions = model.predict(data.descriptions).tolist()
    return {"categories": predictions}


# -------------------- PDF Generation -----------------------------
class PdfRequest(BaseModel):
    # The structure of the JSON payload is up to you – keep it generic
    # so both PnL and BS can reuse the same model if they share fields.
    data: Any


@app.post("/generate-pnl")
async def generate_pnl_endpoint(req: PdfRequest):
    pdf_file = generate_pnl(req.data)                # <-- your function
    if not pdf_file:
        raise HTTPException(status_code=500, detail="PDF generation failed")

    # Ensure we can seek to the start
    pdf_file.seek(0)

    return StreamingResponse(
        io.BytesIO(pdf_file.read()),
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="PnL.pdf"'},
    )


@app.post("/generate-bs")
async def generate_bs_endpoint(req: PdfRequest):
    pdf_file = generate_bs(req.data)                 # <-- your function
    if not pdf_file:
        raise HTTPException(status_code=500, detail="PDF generation failed")

    pdf_file.seek(0)

    return StreamingResponse(
        io.BytesIO(pdf_file.read()),
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="BalanceSheet.pdf"'},
    )


# ----------------------------------------------------------------
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5001)
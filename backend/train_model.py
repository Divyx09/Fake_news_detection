from pathlib import Path

import joblib
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.metrics import accuracy_score, classification_report


DATA_PATH = Path("data/fake_news.csv")
MODEL_DIR = Path("app/models")
MODEL_PATH = MODEL_DIR / "fake_news_model.joblib"
VECTORIZER_PATH = MODEL_DIR / "vectorizer.joblib"


def main() -> None:
    if not DATA_PATH.exists():
        raise FileNotFoundError(
            f"Dataset not found at {DATA_PATH}. Add CSV with columns 'text' and 'label' (0=real, 1=fake)."
        )

    df = pd.read_csv(DATA_PATH)
    if "text" not in df.columns or "label" not in df.columns:
        raise ValueError("Dataset must include 'text' and 'label' columns.")

    x_train, x_test, y_train, y_test = train_test_split(
        df["text"],
        df["label"],
        test_size=0.2,
        random_state=42,
        stratify=df["label"],
    )

    pipeline = Pipeline(
        [
            ("vectorizer", TfidfVectorizer(max_features=20000, ngram_range=(1, 2))),
            ("classifier", LogisticRegression(max_iter=1500)),
        ]
    )

    pipeline.fit(x_train, y_train)
    predictions = pipeline.predict(x_test)

    print(f"Accuracy: {accuracy_score(y_test, predictions):.4f}")
    print(classification_report(y_test, predictions))

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(pipeline.named_steps["classifier"], MODEL_PATH)
    joblib.dump(pipeline.named_steps["vectorizer"], VECTORIZER_PATH)
    print(f"Saved model to {MODEL_PATH}")
    print(f"Saved vectorizer to {VECTORIZER_PATH}")


if __name__ == "__main__":
    main()

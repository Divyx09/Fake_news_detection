from pathlib import Path
from typing import Any

import joblib

from app.config import get_settings


class FakeNewsClassifier:
    def __init__(self) -> None:
        self.settings = get_settings()
        self.hf_classifier: Any | None = None
        self.model: Any | None = None
        self.vectorizer: Any | None = None
        self._fake_label_tokens = {
            token.strip().lower()
            for token in self.settings.hf_fake_labels.split(",")
            if token.strip()
        }
        self._real_label_tokens = {"real", "true", "factual", "label_0"}
        self._load_hf_model()
        self._load_artifacts()

    def _load_hf_model(self) -> None:
        if not self.settings.hf_model_id.strip():
            return

        try:
            from transformers import pipeline

            self.hf_classifier = pipeline(
                self.settings.hf_task,
                model=self.settings.hf_model_id,
            )
        except Exception:
            self.hf_classifier = None

    def _load_artifacts(self) -> None:
        model_path = Path(self.settings.model_path)
        vectorizer_path = model_path.with_name("vectorizer.joblib")

        if model_path.exists() and vectorizer_path.exists():
            self.model = joblib.load(model_path)
            self.vectorizer = joblib.load(vectorizer_path)

    def predict(self, text: str) -> tuple[str, float, str]:
        if self.hf_classifier is not None:
            return self._predict_with_hf(text)

        if self.model is not None and self.vectorizer is not None:
            return self._predict_with_local_model(text)

        return self._fallback_predict(text)

    def _predict_with_local_model(self, text: str) -> tuple[str, float, str]:
        x = self.vectorizer.transform([text])

        if hasattr(self.model, "predict_proba"):
            probas = self.model.predict_proba(x)[0]
            classes = getattr(self.model, "classes_", [0, 1])
            class_to_prob = {int(label): float(score) for label, score in zip(classes, probas)}
            fake_prob = class_to_prob.get(1, 1.0 - class_to_prob.get(0, 0.5))
            real_prob = class_to_prob.get(0, 1.0 - fake_prob)
            label = "Fake" if fake_prob >= real_prob else "Real"
            confidence = fake_prob if label == "Fake" else real_prob
            reason = (
                "Model-based classification "
                f"(Fake likelihood: {fake_prob * 100:.1f}%, Real likelihood: {real_prob * 100:.1f}%)"
            )
            return label, round(confidence, 4), reason

        pred = self.model.predict(x)[0]
        label = "Fake" if int(pred) == 1 else "Real"
        return label, 0.75, "Model-based classification"

    def _predict_with_hf(self, text: str) -> tuple[str, float, str]:
        try:
            output = self.hf_classifier(text, truncation=True, max_length=512, top_k=None)

            if isinstance(output, list) and output and isinstance(output[0], list):
                scores = output[0]
            elif isinstance(output, list):
                scores = output
            else:
                scores = [output]

            fake_prob = 0.0
            real_prob = 0.0
            top_item = {"label": "", "score": 0.5}

            for item in scores:
                raw_label = str(item.get("label", "")).strip().lower()
                score = float(item.get("score", 0.0))

                if score > float(top_item.get("score", 0.0)):
                    top_item = {"label": raw_label, "score": score}

                if raw_label in self._fake_label_tokens or any(token in raw_label for token in self._fake_label_tokens):
                    fake_prob += score
                elif raw_label in self._real_label_tokens or any(token in raw_label for token in self._real_label_tokens):
                    real_prob += score

            # Generic binary labels from many classifiers.
            if fake_prob == 0.0 and real_prob == 0.0 and len(scores) == 1:
                raw_label = str(scores[0].get("label", "")).strip().lower()
                score = float(scores[0].get("score", 0.5))
                if raw_label == "label_1":
                    fake_prob, real_prob = score, 1.0 - score
                elif raw_label == "label_0":
                    real_prob, fake_prob = score, 1.0 - score

            if fake_prob == 0.0 and real_prob == 0.0:
                raw_label = str(top_item.get("label", "")).lower()
                score = float(top_item.get("score", 0.5))
                if "fake" in raw_label or "false" in raw_label or raw_label == "label_1":
                    fake_prob, real_prob = score, 1.0 - score
                else:
                    real_prob, fake_prob = score, 1.0 - score

            label = "Fake" if fake_prob >= real_prob else "Real"
            confidence = fake_prob if label == "Fake" else real_prob
            reason = (
                f"Hugging Face model ({self.settings.hf_model_id}) "
                f"(Fake likelihood: {fake_prob * 100:.1f}%, Real likelihood: {real_prob * 100:.1f}%)"
            )
            return label, round(confidence, 4), reason
        except Exception:
            if self.model is not None and self.vectorizer is not None:
                return self._predict_with_local_model(text)

            return self._fallback_predict(text)

    def _fallback_predict(self, text: str) -> tuple[str, float, str]:
        suspicious_keywords = [
            "shocking",
            "exclusive",
            "you won't believe",
            "miracle",
            "secret",
            "share now",
            "breaking",
            "urgent",
            "hoax",
        ]

        lowered = text.lower()
        score = sum(1 for word in suspicious_keywords if word in lowered)
        fake_prob = min(0.25 + (score * 0.12), 0.95)
        real_prob = max(0.05, 1.0 - fake_prob)

        if score >= 3:
            return (
                "Fake",
                round(fake_prob, 4),
                f"Heuristic fallback (Fake likelihood: {fake_prob * 100:.1f}%, Real likelihood: {real_prob * 100:.1f}%)",
            )

        return (
            "Real",
            round(real_prob, 4),
            f"Heuristic fallback (Fake likelihood: {fake_prob * 100:.1f}%, Real likelihood: {real_prob * 100:.1f}%)",
        )


classifier = FakeNewsClassifier()

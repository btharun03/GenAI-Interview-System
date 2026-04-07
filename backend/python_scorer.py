#!/usr/bin/env python3
"""
Standalone Resume-JD Scoring Microservice
Extracts EXACT scoring logic from app.py for numerical parity
"""

import sys
import json
import re
from collections import Counter
import numpy as np
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

# ============== EXACT FUNCTIONS FROM app.py ==============

def clean_text(text: str) -> str:
    """EXACT copy from app.py"""
    text = re.sub(r'\s+', ' ', text)
    text = re.sub(r'[^a-zA-Z0-9 ]', ' ', text)
    return text.lower().strip()

def extract_core_criteria_from_jd(jd_text: str, top_k: int = 10):
    """EXACT copy from app.py"""
    jd_text = jd_text.lower()

    # Sentences likely to contain requirements
    requirement_lines = [
        line for line in re.split(r'[.\n]', jd_text)
        if any(word in line for word in [
            "require", "experience", "knowledge", "familiar", "understanding",
            "proficient", "skill", "degree"
        ])
    ]

    # Tokenize
    tokens = []
    for line in requirement_lines:
        tokens.extend(re.findall(r'[a-zA-Z][a-zA-Z0-9\+#\.]{1,}', line))

    # Remove junk words
    stopwords = {
        "experience", "knowledge", "familiar", "understanding",
        "required", "requirements", "skills", "ability", "strong",
        "good", "with", "and", "or", "in", "to", "of"
    }

    keywords = [t for t in tokens if t not in stopwords]

    # Return most frequent JD-specific terms
    return [kw for kw, _ in Counter(keywords).most_common(top_k)]

def jd_based_eligibility_boost(resume_text: str, jd_keywords: list) -> float:
    """EXACT copy from app.py"""
    resume_text = resume_text.lower()

    matched = sum(1 for kw in jd_keywords if kw in resume_text)

    if not jd_keywords:
        return 0.0

    coverage = matched / len(jd_keywords)

    # Cap boost to avoid inflation
    return min(0.12, coverage * 0.12)

def resume_vs_jd_score(resume_text: str, jd_text: str) -> float:
    """EXACT copy from app.py scoring logic"""
    # Load the EXACT same model as app.py
    model = SentenceTransformer("all-MiniLM-L6-v2")

    resume_text = clean_text(resume_text)
    jd_text = clean_text(jd_text)

    # ---------- STEP 1: Chunk-based semantic similarity ----------
    resume_chunks = [
        " ".join(resume_text.split()[i:i+200])
        for i in range(0, len(resume_text.split()), 200)
    ]
    jd_chunks = [
        " ".join(jd_text.split()[i:i+200])
        for i in range(0, len(jd_text.split()), 200)
    ]

    resume_emb = model.encode(resume_chunks)
    jd_emb = model.encode(jd_chunks)

    sim_matrix = cosine_similarity(resume_emb, jd_emb)
    semantic_score = np.mean(sim_matrix.max(axis=1))

    # ---------- STEP 2: JD-driven eligibility ----------
    jd_keywords = extract_core_criteria_from_jd(jd_text)
    boost = jd_based_eligibility_boost(resume_text, jd_keywords)

    # ---------- STEP 3: Human-aligned calibration ----------
    calibrated_score = semantic_score + boost + 0.18

    return min(100, round(calibrated_score * 100, 1))

def main():
    """Main function to handle JSON input/output"""
    try:
        # Read JSON input from stdin
        input_data = json.loads(sys.stdin.read())
        
        resume_text = input_data.get('resumeText', '')
        jd_text = input_data.get('jdText', '')
        
        if not resume_text or not jd_text:
            raise ValueError("Both resumeText and jdText are required")
        
        # Calculate score using EXACT app.py logic
        score = resume_vs_jd_score(resume_text, jd_text)
        
        # Return result as JSON
        result = {
            "success": True,
            "score": score
        }
        
        print(json.dumps(result))
        
    except Exception as e:
        # Return error as JSON
        error_result = {
            "success": False,
            "error": str(e)
        }
        print(json.dumps(error_result))
        sys.exit(1)

if __name__ == "__main__":
    main()
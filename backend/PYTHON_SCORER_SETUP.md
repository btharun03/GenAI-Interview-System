# Python Scoring Microservice Setup

## Installation

1. Install Python dependencies:
```bash
cd backend
pip install -r requirements.txt
```

2. Test the Python scorer:
```bash
echo '{"resumeText":"Software engineer with Python experience","jdText":"Looking for Python developer"}' | python python_scorer.py
```

## How It Works

1. **Node.js Backend**: Acts as orchestrator, delegates scoring to Python
2. **Python Microservice**: Uses exact SentenceTransformer logic from app.py
3. **Communication**: JSON via stdin/stdout for fast IPC
4. **Numerical Parity**: Same input → same output (±0.1%)

## Architecture

```
Frontend → Node.js API → Python Scorer → SentenceTransformer → Score
```

The MERN backend now produces IDENTICAL scores to app.py because it uses the same:
- SentenceTransformer("all-MiniLM-L6-v2") model
- Chunk size (200 words)
- Cosine similarity calculation
- Calibration constants (+0.18)
- Rounding logic

## Verification

Test with the same resume/JD files in both:
1. Python Streamlit app (app.py)
2. MERN web application

Scores should match exactly (±0.1% tolerance).
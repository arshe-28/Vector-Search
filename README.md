# T-008 — Embeddings and Vector Search

A small semantic-search application that compares meaning-based retrieval with a simple keyword-search baseline across 20 predefined documents. The React chat-style interface is only an input and results display: **the project does not use an LLM and does not generate conversational answers.**

## What it does

1. Accepts a natural-language query in the React interface.
2. Encodes the query with `sentence-transformers/all-MiniLM-L6-v2` (384-dimensional embedding).
3. Uses FAISS inner-product search over normalized document vectors to retrieve the top three semantic matches. With normalized vectors, inner product is equivalent to cosine similarity.
4. Runs a separate simple keyword-overlap search and returns its top three matches.
5. Displays both result sets and their scores for comparison.

The keyword score and cosine-similarity score are calculated differently. They should not be compared numerically; compare the relevance of the retrieved documents instead.

## Project structure

```text
T008-Vector-Search/
├── api.py                 # FastAPI endpoints used by React
├── documents.py           # 20 documents and 5 sample queries
├── embeddings.py          # Sentence Transformer model and embeddings
├── keyword_search.py      # Keyword-overlap baseline
├── semantic_search.py    # FAISS index and vector search
├── main.py                # Original terminal-based experiment
├── requirements.txt
├── frontend/
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       └── styles.css
└── README.md
```

## Requirements

- Python 3.10 or newer (use a Python version supported by the installed PyTorch/Sentence Transformers packages).
- Node.js 18 or newer and npm.
- Internet access on the first backend run to download the public embedding model.

## Run locally (Windows PowerShell)

### 1. Backend

Open a terminal in the project root:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
python -m uvicorn api:app --reload --port 8000
```

The first startup downloads `all-MiniLM-L6-v2` and builds the FAISS index for the 20 documents. Keep this terminal running. The API health check is `http://localhost:8000/health`; interactive API documentation is available at `http://localhost:8000/docs`.

If you already have a virtual environment and installed the original project dependencies, activate it and run `pip install -r requirements.txt` to add FastAPI and Uvicorn.

### 2. Frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). The frontend sends queries to `http://localhost:8000` by default.

To use a different backend URL, create `frontend/.env` with:

```text
VITE_API_URL=http://localhost:8000
```

Restart the Vite development server after changing environment variables.

## API

`POST /search`

Request:

```json
{"query": "Why do familiar songs bring back childhood memories?"}
```

Response contains `semantic_results` and `keyword_results`, each with a document and numeric score. The API also provides `GET /health`.

## Run the original experiment

From the project root, with the backend dependencies installed:

```powershell
python main.py
```

This prints the top-three results for the five predefined queries, preserving the original assignment experiment.

## Notes on interpretation

- The embedding model creates vectors; FAISS searches those vectors. FAISS is not an embedding model.
- `IndexFlatIP` performs exact inner-product search. Because the vectors are normalized, its scores are cosine similarities.
- Similarity scores are not percentages, confidence values, or guarantees of relevance.
- The keyword baseline tokenizes text and scores the proportion of unique query words found in each document. It is intentionally simple.
- This is retrieval, not generation. No OpenAI, ChatGPT, Gemini, or other large language model is connected.

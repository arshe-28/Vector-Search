from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from documents import DOCUMENTS
from embeddings import create_embeddings
from keyword_search import keyword_search
from semantic_search import build_index, search as semantic_search


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load the model and build the document index once when the API starts.
    model, document_vectors = create_embeddings(DOCUMENTS)
    app.state.embedding_model = model
    app.state.vector_index = build_index(document_vectors)
    yield


app = FastAPI(
    title="Semantic Search API",
    description="Compares semantic vector search with a simple keyword-search baseline.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class SearchRequest(BaseModel):
    query: str = Field(min_length=1, max_length=500)


class SearchResult(BaseModel):
    document: str
    score: float


class SearchResponse(BaseModel):
    query: str
    semantic_results: list[SearchResult]
    keyword_results: list[SearchResult]


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/search", response_model=SearchResponse)
def search_documents(payload: SearchRequest) -> dict[str, Any]:
    query = payload.query.strip()
    if not query:
        raise HTTPException(status_code=422, detail="Please enter a search query.")

    semantic = semantic_search(
        app.state.vector_index,
        app.state.embedding_model,
        DOCUMENTS,
        query,
        top_k=3,
    )
    keyword = keyword_search(DOCUMENTS, query, top_k=3)

    return {
        "query": query,
        "semantic_results": [
            {"document": document, "score": float(score)}
            for document, score in semantic
        ],
        "keyword_results": [
            {"document": document, "score": float(score)}
            for document, score in keyword
        ],
    }

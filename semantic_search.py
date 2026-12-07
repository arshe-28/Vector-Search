import faiss
import numpy as np


def build_index(document_vectors):
    vectors = np.asarray(document_vectors, dtype="float32")
    index = faiss.IndexFlatIP(vectors.shape[1])
    index.add(vectors)
    return index


def search(index, model, documents, query, top_k=3):
    query_vector = model.encode([query], convert_to_numpy=True, normalize_embeddings=True)
    scores, indices = index.search(np.asarray(query_vector, dtype="float32"), top_k)
    return [(documents[int(i)], float(score)) for i, score in zip(indices[0], scores[0])]

from sentence_transformers import SentenceTransformer

MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"


def create_embeddings(texts):
    model = SentenceTransformer(MODEL_NAME)
    vectors = model.encode(texts, convert_to_numpy=True, normalize_embeddings=True)
    return model, vectors

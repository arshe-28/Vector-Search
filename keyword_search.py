import re


def tokenize(text):
    return set(re.findall(r"\b[a-z0-9]+\b", text.lower()))


def keyword_search(documents, query, top_k=3):
    query_words = tokenize(query)
    scored = []
    for document in documents:
        doc_words = tokenize(document)
        score = len(query_words & doc_words) / max(len(query_words), 1)
        scored.append((document, score))
    return sorted(scored, key=lambda item: item[1], reverse=True)[:top_k]

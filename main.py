from documents import DOCUMENTS, QUERIES
from embeddings import create_embeddings
from semantic_search import build_index, search
from keyword_search import keyword_search


def main():
    print("Loading the embedding model and creating document embeddings...\n")
    model, document_vectors = create_embeddings(DOCUMENTS)
    index = build_index(document_vectors)

    for number, query in enumerate(QUERIES, start=1):
        print("=" * 90)
        print(f"QUERY {number}: {query}\n")

        print("SEMANTIC SEARCH — top 3 results")
        for rank, (document, score) in enumerate(search(index, model, DOCUMENTS, query), start=1):
            print(f"{rank}. Similarity: {score:.4f} | {document}")

        print("\nKEYWORD SEARCH — top 3 results")
        for rank, (document, score) in enumerate(keyword_search(DOCUMENTS, query), start=1):
            print(f"{rank}. Word-overlap score: {score:.4f} | {document}")
        print()


if __name__ == "__main__":
    main()

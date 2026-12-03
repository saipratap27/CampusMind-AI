
from fastembed import TextEmbedding

model = None


def get_model():

    global model

    if model is None:
        model = TextEmbedding(
            model_name="sentence-transformers/all-MiniLM-L6-v2"
        )

    return model


def generate_embeddings(texts):

    model = get_model()

    embeddings = list(model.embed(texts))

    return [embedding.tolist() for embedding in embeddings]

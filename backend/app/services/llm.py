
import requests

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL = "qwen2.5:0.5b"


def generate_answer(prompt):

    try:
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": MODEL,
                "prompt": prompt,
                "stream": False,
                "options": {
                    "num_gpu": 0
                }
            },
            timeout=300
        )

        if response.status_code != 200:
            raise Exception(response.text)

        result = response.json()

        return result["response"]

    except requests.exceptions.RequestException as e:
        raise Exception(f"Ollama connection failed: {str(e)}")

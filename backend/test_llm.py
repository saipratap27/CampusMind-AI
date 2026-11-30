
from app.services.llm import generate_answer

prompt = "Explain Artificial Intelligence in simple words."

answer = generate_answer(prompt)

print("AI RESPONSE:")
print(answer)

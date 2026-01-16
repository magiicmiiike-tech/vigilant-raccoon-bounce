import json
from typing import Dict
from openai import AsyncOpenAI

class EvaluationPipeline:
    def __init__(self, config: Dict):
        self.openai = AsyncOpenAI(api_key=config['openai_key'])
        # In production, load from S3
        self.golden = [] # List of {query: str, expected: str}

    async def evaluate_model(self, model: str) -> Dict:
        scores = []
        for item in self.golden:
            response = await self.openai.chat.completions.create(
                model=model, 
                messages=[{"role": "user", "content": item['query']}]
            )
            content = response.choices[0].message.content
            # Simple match; in production use BERTScore or LLM-as-judge
            score = 1.0 if content == item['expected'] else 0.0
            scores.append(score)
        
        avg = sum(scores)/len(scores) if scores else 0.0
        return {'avg_score': avg, 'passed': avg > 0.8}
"""
LLM Module - Groq LLM integration for interview conversations
"""

from groq import AsyncGroq
from typing import List, Dict, Optional
import json
import re

from config import settings


class InterviewLLM:
    """
    Handles AI-powered interview conversation using Groq LLM
    Manages question generation, answer evaluation, and follow-ups
    """

    def __init__(self):
        self.client = AsyncGroq(api_key=settings.GROQ_API_KEY)
        self.model = settings.GROQ_MODEL
        self.conversation_history: List[Dict[str, str]] = []

    def _parse_json(self, text: str) -> dict:
        """Parse JSON from LLM response, handling markdown fences and leading prose."""
        text = text.strip()
        # Remove all markdown code fences regardless of position
        text = re.sub(r"```(?:json)?", "", text).strip()
        # Find the JSON object boundaries, skipping any leading prose
        start = text.find("{")
        if start == -1:
            raise ValueError("No JSON object found")
        end = text.rfind("}")
        if end == -1:
            raise ValueError("No closing brace found")
        return json.loads(text[start : end + 1])

    async def generate_question(
        self,
        job_role: str,
        difficulty: str,
        question_number: int,
        context: Optional[str] = None
    ) -> str:
        system_prompt = (
            f"You are an expert interviewer conducting a {difficulty} level interview "
            f"for a {job_role} position. Generate thoughtful, relevant interview questions "
            f"that assess both technical skills and behavioural competencies. "
            f"Be professional and encouraging. Return only the question, no preamble."
        )

        user_prompt = f"Generate interview question #{question_number}."
        if context:
            user_prompt += f"\n\nContext from previous answers:\n{context}"

        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user",   "content": user_prompt},
                ],
                temperature=0.7,
                max_tokens=1500,
                reasoning_effort = "none",
            )

            question = response.choices[0].message.content.strip()
            self.conversation_history.append({"role": "assistant", "content": question})
            return question

        except Exception as e:
            print(f"Error generating question: {e}")
            return "Can you tell me about your experience and background?"

    async def evaluate_answer(
        self,
        question: str,
        answer: str,
        job_role: str
    ) -> Dict[str, any]:
        prompt = (
            f"Evaluate this interview answer for a {job_role} position.\n\n"
            f"Question: {question}\n"
            f"Answer: {answer}\n\n"
            f"Scoring rubric (0-10):\n"
            f"  9-10: Exceptional — comprehensive, insightful, directly relevant, shows deep expertise\n"
            f"  7-8:  Strong — clear, relevant, well-structured, demonstrates solid competence\n"
            f"  5-6:  Adequate — answers the question but lacks depth, specifics, or structure\n"
            f"  3-4:  Weak — partially relevant but missing key points or unclear\n"
            f"  0-2:  Poor — off-topic, incoherent, or no meaningful answer\n\n"
            f"Important scoring notes:\n"
            f"  - Detailed, thorough answers should be rewarded, NOT penalised for length\n"
            f"  - Real-world examples and specifics should push the score UP\n"
            f"  - Only penalise verbosity if the answer is genuinely rambling or off-topic\n"
            f"  - A confident, experienced professional giving a detailed answer should score 7-9\n\n"
            f"Provide a JSON object with keys: score (0-10 integer), feedback (string), "
            f"strengths (array of strings), improvements (array of strings). "
            f"Return only valid JSON, no markdown."
        )

        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are a senior HR interviewer calibrating scores fairly. Strong, detailed answers from experienced professionals should score 7-9. Reserve 5-6 for adequate-but-basic answers. Return only valid JSON."},
                    {"role": "user",   "content": prompt},
                ],
                temperature=0.3,
                max_tokens=400,
            )

            result = response.choices[0].message.content.strip()
            try:
                return self._parse_json(result)
            except (json.JSONDecodeError, ValueError):
                return {"score": 7, "feedback": result, "strengths": [], "improvements": []}

        except Exception as e:
            print(f"Error evaluating answer: {e}")
            return {"score": 5, "feedback": "Unable to evaluate answer at this time.", "strengths": [], "improvements": []}

    async def generate_followup(
        self,
        original_question: str,
        answer: str,
        job_role: Optional[str] = None
    ) -> Optional[str]:
        role_context = f" for a {job_role} position" if job_role else ""
        prompt = (
            f"You are an interviewer{role_context}. Read the exchange below and decide "
            f"whether a single follow-up question would meaningfully probe deeper "
            f"(e.g. to clarify a vague point, ask for a concrete example, or test the "
            f"reasoning behind the answer).\n\n"
            f"Q: {original_question}\n"
            f"A: {answer}\n\n"
            f"If a good follow-up exists, return ONLY that one question (no preamble). "
            f"If the answer is already thorough or a follow-up would add little, "
            f"respond with exactly 'NONE'."
        )

        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.6,
                max_tokens=100,
            )

            followup = response.choices[0].message.content.strip()
            return None if "NONE" in followup.upper() else followup

        except Exception as e:
            print(f"Error generating follow-up: {e}")
            return None

    async def generate_summary(
        self,
        job_role: str,
        qa_pairs: List[Dict[str, str]],
        emotion_data: Optional[Dict] = None,
        calculated_score: Optional[int] = None,
    ) -> Dict[str, any]:
        qa_text = "\n\n".join(
            f"Q: {qa['question']}\nA: {qa['answer']}" for qa in qa_pairs
        )

        emotion_context = ""
        if emotion_data:
            emotion_context = f"\n\nEmotional Analysis:\n{json.dumps(emotion_data, indent=2)}"

        score_instruction = (
            f"- score: use exactly {calculated_score} (calculated from per-question evaluations)\n"
            if calculated_score is not None
            else "- score: integer 0-100 reflecting overall performance\n"
        )

        prompt = (
            f"Generate a comprehensive interview summary for a {job_role} candidate.\n\n"
            f"Interview Transcript:\n{qa_text}{emotion_context}\n\n"
            f"Return a JSON object with these exact keys:\n"
            f"- assessment: a plain paragraph (2-4 sentences) summarising the candidate's overall performance. "
            f"Write in plain English only — do not include any JSON, curly braces, or nested objects inside this string.\n"
            f"- strengths: array of 2-4 short plain-text strings (e.g. \"Strong problem solving skills\")\n"
            f"- concerns: array of 0-3 short plain-text strings describing areas to improve\n"
            f"- recommendation: exactly one of: Strong Yes / Yes / Maybe / No\n"
            f"{score_instruction}"
            f"Return only valid JSON. All string values must be plain readable text."
        )

        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are an expert HR interviewer providing hiring assessments. Return only valid JSON with plain English string values."},
                    {"role": "user",   "content": prompt},
                ],
                temperature=0.4,
                max_tokens=800,
                response_format={"type": "json_object"},
            )

            result = response.choices[0].message.content.strip()
            try:
                parsed = self._parse_json(result)
                # Always use the hard-calculated score if available
                if calculated_score is not None:
                    parsed["score"] = calculated_score
                return parsed
            except (json.JSONDecodeError, ValueError):
                return {
                    "assessment": "The interview has been completed. Please review the transcript for details.",
                    "strengths": [],
                    "concerns": [],
                    "recommendation": "Review Required",
                    "score": calculated_score if calculated_score is not None else 50,
                }

        except Exception as e:
            print(f"Error generating summary: {e}")
            return {
                "assessment": "Unable to generate summary at this time.",
                "strengths": [],
                "concerns": [],
                "recommendation": "Manual Review Required",
                "score": calculated_score if calculated_score is not None else 0,
            }

    def reset_conversation(self):
        """Clear conversation history"""
        self.conversation_history = []

import os
import json
import re
import time
from flask import Flask, request, jsonify
from flask_cors import CORS
from PyPDF2 import PdfReader
from crewai import Agent, Task, Crew, LLM

app = Flask(__name__)
CORS(app)

# ── API Keys (6th key dedicated to Mock Interview) ───────────────────────────
AGENT_KEYS = [
    "AIzaSyA4jVw0MO_4FFJ2WHl-8mcrrAAkTXMcXp8",
    "AIzaSyBgYUPUot8yONpT4rT7CBBgmXBd2X6Cxfc",
    "AIzaSyBeDdsk5JU_QMV47EF3sMNR2K0OZCijvSY",
    "AIzaSyCZYYCnYe_FL2w5q9CsH8OdefnTLbJUSOQ",
    "AIzaSyBqOpAzjnA5WhxtrCIfgqOapWqRGaq08UA",
    "AIzaSyBKB535hw8OoHazN2ESCnfTOttkxxbGPSs",  # Mock Interview key
]
os.environ["GEMINI_API_KEY"] = AGENT_KEYS[0]

MODELS = ["gemini/gemini-2.5-flash", "gemini/gemini-2.0-flash"]

# ── Helpers ──────────────────────────────────────────────────────────────────
def extract_text_from_pdf(pdf_file):
    text = ""
    try:
        reader = PdfReader(pdf_file)
        for page in reader.pages:
            extracted = page.extract_text()
            if extracted:
                text += extracted + "\n"
    except Exception as e:
        print("Error reading PDF:", e)
    return text

def extract_json_from_text(text):
    text = text.strip()
    text = re.sub(r'^```(?:json)?\s*', '', text)
    text = re.sub(r'\s*```$', '', text)
    text = text.strip()
    for i, c in enumerate(text):
        if c == '{':
            depth = 0
            for j in range(i, len(text)):
                if text[j] == '{': depth += 1
                elif text[j] == '}': depth -= 1
                if depth == 0:
                    return json.loads(text[i:j+1])
        elif c == '[':
            depth = 0
            for j in range(i, len(text)):
                if text[j] == '[': depth += 1
                elif text[j] == ']': depth -= 1
                if depth == 0:
                    return json.loads(text[i:j+1])
    return json.loads(text)

def run_agent(key_index, role, goal, backstory, task_desc, expected, temp=0.6):
    api_key = AGENT_KEYS[key_index]
    for model in MODELS:
        print(f"    Trying {model}...")
        try:
            llm = LLM(model=model, api_key=api_key, temperature=temp)
            agent = Agent(role=role, goal=goal, backstory=backstory, llm=llm, verbose=False, allow_delegation=False)
            task = Task(description=task_desc, expected_output=expected, agent=agent)
            crew = Crew(agents=[agent], tasks=[task], verbose=False)
            result = crew.kickoff()
            raw = result.tasks_output[0].raw if hasattr(result.tasks_output[0], 'raw') else str(result.tasks_output[0])
            print(f"    [OK] {model}")
            return raw
        except Exception as e:
            print(f"    [FAIL] {model}: {str(e)[:100]}")
            time.sleep(2)
    raise Exception("All models failed")

# ── ENDPOINT 1: Resume Analyst ───────────────────────────────────────────────
@app.route('/api/agent/resume', methods=['POST'])
def agent_resume():
    if 'resume' not in request.files:
        return jsonify({'error': 'No resume file'}), 400
    file = request.files['resume']
    if not file.filename.lower().endswith('.pdf'):
        return jsonify({'error': 'PDF only'}), 400
    resume_text = extract_text_from_pdf(file)
    if not resume_text.strip():
        return jsonify({'error': 'Empty PDF'}), 400

    print("\n[Agent 1] Resume Analyst...")
    try:
        raw = run_agent(0,
            role="Senior ATS Resume Analyst",
            goal="Analyze resume: ATS score, skill map, suggestions.",
            backstory="Senior ATS expert, reviewed thousands of tech resumes for Google, Amazon, Microsoft.",
            temp=0.5,
            task_desc=f"""Analyze this resume. Respond with ONLY valid JSON:

Resume:
'''
{resume_text}
'''

{{
  "atsScore": <integer 0-100>,
  "skills": [{{"name": "<Skill>", "level": <0-100>, "status": "<strong|good|moderate|weak>"}}],
  "suggestions": [{{"type": "<critical|improvement|good>", "text": "<advice>"}}]
}}

6-10 skills, 5-7 suggestions. strong(>80), good(65-80), moderate(40-64), weak(<40).""",
            expected="JSON with atsScore, skills, suggestions."
        )
        return jsonify(extract_json_from_text(raw))
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ── ENDPOINT 2: Job Search ───────────────────────────────────────────────────
@app.route('/api/agent/jobs', methods=['POST'])
def agent_jobs():
    resume_text = request.json.get('resumeText', '')
    if not resume_text:
        return jsonify({'error': 'No resume text'}), 400

    print("\n[Agent 2] Job Search...")
    try:
        raw = run_agent(1,
            role="Job Market Research Specialist",
            goal="Find relevant jobs from LinkedIn, Indeed, Naukri, Glassdoor, Internshala, AngelList.",
            backstory="You monitor job postings across all major hiring platforms.",
            temp=0.8,
            task_desc=f"""Find 8-10 job listings for this candidate. ONLY valid JSON array:

Resume:
'''
{resume_text}
'''

[{{"company": "<name>", "role": "<title>", "location": "<city/remote>", "type": "<Internship|Full-time>", "source": "<LinkedIn|Indeed|Naukri|Glassdoor|Internshala|AngelList>", "url": "<realistic URL>", "deadline": "<e.g. 5 days left>"}}]""",
            expected="JSON array of 8-10 jobs."
        )
        return jsonify(extract_json_from_text(raw))
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ── ENDPOINT 3: Job Matcher ──────────────────────────────────────────────────
@app.route('/api/agent/match', methods=['POST'])
def agent_match():
    data = request.json or {}
    resume_text = data.get('resumeText', '')
    jobs = data.get('jobs', [])
    if not resume_text:
        return jsonify({'error': 'No resume text'}), 400

    print("\n[Agent 3] Job Matcher...")
    try:
        raw = run_agent(2,
            role="AI Job-Candidate Matcher",
            goal="Score jobs against candidate profile with match percentages.",
            backstory="AI recruiter computing match percentages based on skill overlap.",
            temp=0.4,
            task_desc=f"""Match jobs to this resume. ONLY valid JSON array:

Resume:
'''
{resume_text}
'''

Jobs:
'''
{json.dumps(jobs)}
'''

[{{"company": "<name>", "role": "<title>", "location": "<loc>", "type": "<type>", "match": <0-100>, "source": "<platform>", "url": "<url>", "deadline": "<deadline>", "status": "not-applied", "saved": false, "recommendation": "<1 line>"}}]

Sort by match highest first.""",
            expected="JSON array of matched jobs."
        )
        return jsonify(extract_json_from_text(raw))
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ── ENDPOINT 4: Career Roadmap ───────────────────────────────────────────────
@app.route('/api/agent/roadmap', methods=['POST'])
def agent_roadmap():
    resume_text = request.json.get('resumeText', '')
    if not resume_text:
        return jsonify({'error': 'No resume text'}), 400

    print("\n[Agent 4] Career Roadmap...")
    try:
        raw = run_agent(3,
            role="AI Career Strategy Architect",
            goal="Create phased career roadmap for the candidate.",
            backstory="Career coach designing personalized prep plans for tech professionals.",
            temp=0.6,
            task_desc=f"""Create career roadmap. ONLY valid JSON:

Resume:
'''
{resume_text}
'''

{{
  "phases": [
    {{
      "title": "<e.g. Phase 1: Foundation Building>",
      "weeks": "<e.g. Week 1-4>",
      "status": "<completed|in-progress|upcoming|locked>",
      "color": "<emerald|blue|indigo|purple>",
      "items": [{{"name": "<task>", "done": <true|false>}}]
    }}
  ]
}}

4 phases. Phase 1=completed, 2=in-progress, 3=upcoming, 4=locked. 3-5 items each.""",
            expected="JSON with phases array."
        )
        return jsonify(extract_json_from_text(raw))
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ── ENDPOINT 5: Personal Coach ───────────────────────────────────────────────
@app.route('/api/agent/coach', methods=['POST'])
def agent_coach():
    resume_text = request.json.get('resumeText', '')
    if not resume_text:
        return jsonify({'error': 'No resume text'}), 400

    print("\n[Agent 5] Personal Coach...")
    try:
        raw = run_agent(4,
            role="Personalized AI Resume Coach",
            goal="Provide coaching tips on what is missing in the resume.",
            backstory="Career mentor who knows what hiring managers look for.",
            temp=0.7,
            task_desc=f"""Review resume, give coaching tips. ONLY valid JSON array:

Resume:
'''
{resume_text}
'''

[{{"category": "<Resume Fix|Skill Gap|Interview Prep|Portfolio|Networking>", "tip": "<actionable tip>", "priority": "<high|medium|low>", "impact": "<brief impact>"}}]

5-7 tips. At least 2 high priority.""",
            expected="JSON array of coaching tips."
        )
        return jsonify(extract_json_from_text(raw))
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ── MOCK INTERVIEW: Generate Questions ───────────────────────────────────────
@app.route('/api/mock-interview/questions', methods=['POST'])
def generate_interview_questions():
    try:
        data = request.get_json()
        topic = data.get('topic', 'Technical DSA')
        difficulty = data.get('difficulty', 'Medium')
        count = data.get('count', 5)

        raw = run_agent(
            key_index=5,
            role="Interview Question Generator",
            goal=f"Generate {count} interview questions for a {topic} interview at {difficulty} difficulty level.",
            backstory="You are an experienced technical interviewer at top tech companies.",
            task_desc=f"""Generate exactly {count} interview questions for a "{topic}" mock interview.
Difficulty: {difficulty}

Return ONLY a JSON array of objects. Each object must have:
- "id": question number (1, 2, 3...)
- "question": the interview question text
- "type": "technical" or "behavioral" or "system-design"
- "expectedTopics": array of 2-3 key topics the answer should cover
- "timeLimit": suggested time in seconds (60-180)

Example: [{{"id": 1, "question": "Explain...", "type": "technical", "expectedTopics": ["arrays", "time complexity"], "timeLimit": 120}}]""",
            expected="JSON array of interview questions."
        )
        return jsonify(extract_json_from_text(raw))
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


# ── MOCK INTERVIEW: Analyze Performance ──────────────────────────────────────
@app.route('/api/mock-interview/analyze', methods=['POST'])
def analyze_interview():
    try:
        data = request.get_json()
        topic = data.get('topic', 'Technical')
        qa_pairs = data.get('qaPairs', [])

        # Build transcript
        transcript = ""
        for i, qa in enumerate(qa_pairs):
            transcript += f"\nQ{i+1}: {qa.get('question', '')}\nAnswer: {qa.get('answer', 'No answer provided')}\n"

        raw = run_agent(
            key_index=5,
            role="Interview Performance Analyst",
            goal="Analyze mock interview performance and provide detailed, actionable feedback.",
            backstory="You are a senior hiring manager who has conducted 1000+ interviews at FAANG companies. You provide brutally honest but constructive feedback.",
            task_desc=f"""Analyze this {topic} mock interview transcript and provide detailed performance feedback.

TRANSCRIPT:
{transcript}

Return ONLY a valid JSON object with these fields:
- "overallScore": number 0-100
- "communication": number 0-100 (clarity, structure, confidence)
- "technicalAccuracy": number 0-100 (correctness of answers)
- "problemSolving": number 0-100 (approach, methodology)
- "confidence": number 0-100 (based on answer quality and completeness)
- "summary": 2-3 sentence overall assessment
- "strengths": array of 2-3 specific strengths observed
- "improvements": array of 2-3 specific areas to improve with actionable advice
- "questionFeedback": array of objects, one per question, each with:
  - "questionId": number
  - "score": number 0-100
  - "feedback": specific feedback for that answer
  - "missed": what key points were missed (if any)

Be specific and reference actual content from the answers.""",
            expected="JSON object with interview analysis."
        )
        result = extract_json_from_text(raw)
        # If it's a list, take first element
        if isinstance(result, list) and len(result) > 0:
            result = result[0]
        return jsonify(result)
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    print("=" * 60)
    print("  CrewAI Multi-Agent Server (Streaming)")
    print("  5 independent endpoints, 5 API keys")
    print("  + Mock Interview: /api/mock-interview/questions")
    print("  + Mock Interview: /api/mock-interview/analyze")
    print("  http://127.0.0.1:5001")
    print("=" * 60)
    app.run(port=5001, debug=True)


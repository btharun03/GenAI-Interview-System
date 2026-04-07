const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GENAI_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

// Exact Python json_fix function
const jsonFix = (raw) => {
  console.log('Attempting to parse JSON from raw response...');
  
  const cleaned = raw.replace(/```json|```/g, '').trim();
  
  try {
    const parsed = JSON.parse(cleaned);
    console.log('JSON parsed successfully');
    return parsed;
  } catch (error) {
    console.error('JSON parsing failed:', error.message);
    console.error('Cleaned text:', cleaned.substring(0, 500));
    throw new Error('Could not parse Gemini output to JSON');
  }
};

// Fallback mock data for when API quota is exceeded
const getMockQuestions = (questionCounts) => {
  return {
    mcqs: Array(questionCounts.mcq).fill().map((_, i) => ({
      q: `Sample MCQ ${i + 1}: What is a key programming concept?`,
      opts: ["A. Variables", "B* Functions", "C. Comments", "D. Syntax"]
    })),
    coding: Array(questionCounts.coding).fill().map((_, i) => ({
      title: `Sample Coding Problem ${i + 1}`,
      question: "Write a function to solve a basic programming challenge.",
      function_signature: "def solution():\n    # Your code here\n    pass",
      test_cases: [{input: [], expected: "result"}],
      solution_outline: "Implement the required logic step by step."
    })),
    behavioural: Array(questionCounts.behavioral).fill().map((_, i) => 
      `Sample behavioral question ${i + 1}: Tell me about a challenging situation you faced.`
    )
  };
};

// Generate questions - LeetCode style coding problems with custom counts
const generateQuestions = async (resumeText, jdText, questionCounts = { mcq: 2, coding: 1, behavioral: 1 }) => {
  try {
    console.log('Generating questions with Gemini...', questionCounts);
    
    // Validate API key
    if (!process.env.GENAI_KEY) {
      throw new Error('GENAI_KEY environment variable is not set');
    }
    
    const prompt = `
Resume:
${resumeText}

Job Description:
${jdText}

Generate exactly ${questionCounts.mcq} MCQs, ${questionCounts.coding} coding problems, and ${questionCounts.behavioral} behavioral questions.

Return ONLY this JSON structure:
{
  "mcqs": [
    {"q":"What is JavaScript?", "opts":["A. Programming language", "B* Scripting language", "C. Markup language", "D. Database"]}
  ],
  "coding": [
     {
       "title": "Array Sum",
       "question": "Calculate sum of array elements",
       "function_signatures": {
         "Python": "def solution(nums):\n    # Write your code here\n    pass",
         "C++": "class Solution {\npublic:\n    int solution(vector<int>& nums) {\n        // Write your code here\n        return 0;\n    }\n};",
         "Java": "class Solution {\n    public int solution(int[] nums) {\n        // Write your code here\n        return 0;\n    }\n}",
         "JavaScript": "function solution(nums) {\n    // Write your code here\n    return 0;\n}"
       },
       "test_cases": [{"input": [1,2,3], "expected": 6}],
       "solution_outline": "Iterate through array and sum elements"
     }
  ],
  "behavioural": ["Tell me about a challenging project you worked on"]
}

Generate ${questionCounts.mcq} MCQ objects, ${questionCounts.coding} coding objects, and ${questionCounts.behavioral} behavioral strings.
`;

    console.log('Calling Gemini API...');
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    console.log('Gemini response received, parsing JSON...');
    console.log('Raw response length:', text.length);
    console.log('First 200 chars:', text.substring(0, 200));
    
    const parsed = jsonFix(text);
    console.log('Parsed result:', JSON.stringify(parsed, null, 2));
    
    // Ensure arrays for multiple questions
    if (parsed.coding && !Array.isArray(parsed.coding)) {
      parsed.coding = [parsed.coding];
    }
    if (parsed.behavioural && !Array.isArray(parsed.behavioural)) {
      parsed.behavioural = [parsed.behavioural];
    }
    
    return parsed;
  } catch (error) {
    console.error('Error generating questions:', error);
    
    // Handle quota exceeded error with fallback
    if (error.message.includes('429') || error.message.includes('quota')) {
      console.log('API quota exceeded, using mock data as fallback');
      return getMockQuestions(questionCounts);
    }
    
    console.error('Error stack:', error.stack);
    throw new Error(`Question generation failed: ${error.message}`);
  }
};

// Generate improvement suggestions - exact Python prompt
const generateSuggestions = async (resumeText, jdText) => {
  const prompt = `
    Resume:
    ${resumeText}

    Job Description:
    ${jdText}

    Suggest all specific improvements to the resume so it better matches the JD.
    `;
  
  const result = await model.generateContent(prompt);
  const response = await result.response;
  return response.text();
};

// Evaluate behavioral answer - exact Python prompt and scoring
const evaluateBehavioralAnswer = async (question, answer) => {
  const prompt = `
Score 1–10 and give feedback for this behavioural answer (use STAR criteria): ${answer}`;
  
  const result = await model.generateContent(prompt);
  const response = await result.response;
  const evaluation = response.text();
  
  // Extract score - exact Python logic: int(next((w for w in feedback.split() if w.isdigit()), 5))
  const scoreMatch = evaluation.match(/(\d+)/);
  const behavioralScore = scoreMatch ? parseInt(scoreMatch[1]) : 5;
  
  // Python: st.session_state.scores["behav"] = min(score, 10)
  const finalScore = Math.min(behavioralScore, 10);
  
  return {
    score: finalScore, // Max 10 points - exact Python logic
    evaluation
  };
};

module.exports = {
  generateQuestions,
  generateSuggestions,
  evaluateBehavioralAnswer
};
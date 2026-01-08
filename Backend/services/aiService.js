import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();

export const MODEL_NAME = "gemini-2.5-flash";
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: MODEL_NAME });

const generationConfig = {
  temperature: 1,
  topP: 0.95,
  maxOutputTokens: 8192,
  responseMimeType: "application/json",
};
export const generateCourseModules = async (
  topic,
  description,
  moduleCount
) => {
  if (!process.env.GOOGLE_GEMINI_API_KEY) {
    return fallbackModules(topic, description, moduleCount);
  }

  const prompt = `
    Generate a course curriculum.
    Topic: "${topic}"
    Description: "${description}"
    Constraint: Create exactly ${moduleCount} modules.
    Constraint: Each module must have 3-5 lessons.
  `;

  const chatSession = model.startChat({
    generationConfig,
    history: [
      {
        role: "user",
        parts: [
          {
            text: "Generate a course curriculum. Topic: 'Python'. Description: 'Basics'. Constraint: Create exactly 2 modules.",
          },
        ],
      },
      {
        role: "model",
        parts: [
          {
            text: `
          {
            "modules": [
              {
                "title": "Introduction to Python",
                "description": "Setting up the environment",
                "lessons": [
                  { "title": "Installing Python" },
                  { "title": "Hello World Script" }
                ]
              },
              {
                "title": "Variables",
                "description": "Storing data",
                "lessons": [
                  { "title": "Strings and Numbers" },
                  { "title": "Boolean Logic" }
                ]
              }
            ]
          }
        `,
          },
        ],
      },
    ],
  });

  try {
    const result = await chatSession.sendMessage(prompt);
    return JSON.parse(result.response.text());
  } catch (error) {
    console.error("Gemini Structure Error:", error);
    if (error?.status === 403) {
      return fallbackModules(topic, description, moduleCount);
    }
    return { modules: [] };
  }
};
export const generateLessonContent = async (courseTitle, lessonTitle) => {
  if (!process.env.GOOGLE_GEMINI_API_KEY) {
    return fallbackLessonContent(courseTitle, lessonTitle);
  }

  const prompt = `
    Explain the concepts in detail.
    Course Topic: "${courseTitle}"
    Lesson Title: "${lessonTitle}"
    
    Output Format: A JSON Array of content blocks.
    Requirement:
    1. Include 2-3 detailed content blocks (title, explanation, code_examples).
    2. Include exactly 1 'mcq_quiz' block at the end with 2-3 questions.
  `;

  const chatSession = model.startChat({
    generationConfig,
    history: [
      {
        role: "user",
        parts: [
          {
            text: "Explain the concepts in detail. Course Topic: 'Python'. Lesson Title: 'Variables'.",
          },
        ],
      },
      {
        role: "model",
        parts: [
          {
            text: `
          [
            {
              "type": "content",
              "title": "What is a Variable?",
              "explanation": "A variable is a container for data.",
              "code_examples": []
            },
            {
              "type": "content",
              "title": "Naming Syntax",
              "explanation": "Must start with a letter or underscore.",
              "code_examples": [ { "code": "x = 5\nmy_name = 'John'" } ]
            },
            {
              "type": "quiz",
              "title": "Quick Check",
              "questions": [
                {
                  "question": "Which of these is a valid variable name?",
                  "options": ["2name", "my-name", "user_name", "$name"],
                  "correct_answer": "user_name"
                },
                {
                  "question": "Variables in Python are case-sensitive.",
                  "options": ["True", "False"],
                  "correct_answer": "True"
                }
              ]
            }
          ]
        `,
          },
        ],
      },
    ],
  });

  try {
    const result = await chatSession.sendMessage(prompt);
    const json = JSON.parse(result.response.text());

    if (Array.isArray(json)) return json;
    if (json.content) return json.content;
    return [json];
  } catch (error) {
    console.error("Gemini Content Error:", error);
    if (error?.status === 403) {
      return fallbackLessonContent(courseTitle, lessonTitle);
    }
    return [
      {
        type: "content",
        title: "Error",
        explanation: "Failed to generate content.",
        code_examples: [],
      },
    ];
  }
};
const fallbackModules = (topic, description, moduleCount) => {
  const count = Number(moduleCount) > 0 ? Number(moduleCount) : 1;
  const modules = Array.from({ length: count }).map((_, idx) => ({
    title: `${topic} Module ${idx + 1}`,
    description: description || `${topic} overview`,
    lessons: [{ title: `${topic} Lesson 1` }, { title: `${topic} Lesson 2` }],
  }));
  return { modules };
};

const fallbackLessonContent = (courseTitle, lessonTitle) => [
  {
    type: "text",
    contents: `${lessonTitle}: content unavailable because the AI key is blocked. Please add a valid API key to continue.`,
  },
];

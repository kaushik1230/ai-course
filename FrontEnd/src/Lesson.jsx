import React, { useEffect, useState } from "react";

import axios from "axios";
import { useAuth0 } from "@auth0/auth0-react";

const decodeHtml = (html) => {
  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
};
const formatContent = (content) => {
  if (!content) return "";
  let formatted = decodeHtml(content);
  formatted = formatted.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  formatted = formatted.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  formatted = formatted.replace(/_([^_]+)_/g, "<em>$1</em>");
  formatted = formatted.replace(
    /<precode>\s*<code>/gi,
    '<pre class="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto my-4"><code class="text-sm">'
  );
  formatted = formatted.replace(/<\/code>\s*<\/precode>/gi, "</code></pre>");
  formatted = formatted.replace(
    /<code>/gi,
    '<code class="bg-gray-200 text-gray-900 px-2 py-1 rounded text-sm">'
  );
  formatted = formatted.replace(/\n/g, "<br/>");

  return formatted;
};

function Lesson({ courseId, lessonId }) {
  const { getAccessTokenSilently } = useAuth0();

  const [contents, setContents] = useState([]);
  const [videoIds, setVideoIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mcqAnswers, setMcqAnswers] = useState({});

  useEffect(() => {
    const fetchLessonData = async () => {
      try {
        setLoading(true);
        setError(null);
        const token = await getAccessTokenSilently();

        const res = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/${courseId}/${lessonId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        console.log("Lesson API Response:", res.data);
        console.log("Content array:", res.data?.content);
        console.log("Video IDs:", res.data?.videoIds);
        setContents(res.data?.content || []);
        setVideoIds(res.data?.videoIds || []);
      } catch (error) {
        console.error("Error fetching lesson:", error);
        setError(
          error.response?.data?.error ||
            "Failed to load lesson. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    if (courseId && lessonId) fetchLessonData();
  }, [getAccessTokenSilently, courseId, lessonId]);

  return (
    <div className="min-h-screen w-full px-3 sm:px-4 md:px-6 lg:px-8 pt-16 sm:pt-20 lg:pt-24 pb-8 transition-all duration-300 bg-white">
      <div className="max-w-4xl mx-auto">
        {loading ? (
          <div className="flex justify-center py-20">
            <p className="text-gray-500 animate-pulse">Loading content...</p>
          </div>
        ) : error ? (
          <div className="flex justify-center py-20">
            <p className="text-center text-red-500">{error}</p>
          </div>
        ) : (
          <div className="space-y-6">
            {contents.length === 0 ? (
              <p className="text-center text-gray-400">
                No content available for this lesson.
              </p>
            ) : (
              contents.map((item, index) => {
                console.log(`Rendering item ${index}:`, item);
                if (item.type === "text" || item.type === "content") {
                  return (
                    <div key={index} className="prose prose-slate max-w-none">
                      <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2">
                        {item.title}
                      </h3>
                      <div
                        className="text-gray-800 leading-relaxed text-sm sm:text-base md:text-lg mb-4 lesson-content"
                        dangerouslySetInnerHTML={{
                          __html: formatContent(
                            item.explanation || item.contents || ""
                          ),
                        }}
                      />
                      {item.code_examples && item.code_examples.length > 0 && (
                        <pre className="bg-gray-900 text-gray-100 p-3 sm:p-4 rounded-lg overflow-x-auto text-xs sm:text-sm">
                          <code>
                            {item.code_examples.map((ex) => ex.code).join("\n")}
                          </code>
                        </pre>
                      )}
                    </div>
                  );
                } else if (item.type === "quiz" || item.type === "mcq_quiz") {
                  return (
                    <div
                      key={index}
                      className="bg-blue-50 p-4 sm:p-6 rounded-lg border border-blue-100"
                    >
                      <h3 className="text-lg sm:text-xl font-bold text-blue-900 mb-4">
                        {item.title || "Quiz"}
                      </h3>
                      {item.questions?.map((q, qIdx) => {
                        const answerKey = `${index}-${qIdx}`;
                        const selected = mcqAnswers[answerKey];
                        const isCorrect =
                          selected && selected === q.correct_answer;

                        return (
                          <div key={qIdx} className="mb-5">
                            <p className="font-semibold text-sm sm:text-base mb-3 text-gray-900">
                              {q.question}
                            </p>
                            <div className="space-y-2">
                              {q.options?.map((opt, oIdx) => {
                                const isChosen = selected === opt;
                                const showState = Boolean(selected);
                                const correct = q.correct_answer === opt;
                                const baseClasses =
                                  "w-full text-left border rounded-lg px-3 py-2 text-sm sm:text-base transition shadow-sm";

                                let stateClasses =
                                  "bg-white border-gray-200 hover:border-blue-300";
                                if (showState) {
                                  if (isChosen && isCorrect) {
                                    stateClasses =
                                      "bg-green-50 border-green-300 text-green-900";
                                  } else if (isChosen && !isCorrect) {
                                    stateClasses =
                                      "bg-red-50 border-red-300 text-red-900";
                                  } else if (correct) {
                                    stateClasses =
                                      "bg-green-50 border-green-200 text-green-900";
                                  } else {
                                    stateClasses =
                                      "bg-white border-gray-200 text-gray-800";
                                  }
                                }

                                return (
                                  <button
                                    key={oIdx}
                                    type="button"
                                    onClick={() =>
                                      setMcqAnswers((prev) => ({
                                        ...prev,
                                        [answerKey]: opt,
                                      }))
                                    }
                                    className={`${baseClasses} ${stateClasses}`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                            {selected && q.correct_answer && (
                              <p
                                className={`mt-2 text-sm ${
                                  isCorrect ? "text-green-700" : "text-red-700"
                                }`}
                              >
                                {isCorrect
                                  ? "Correct!"
                                  : `Incorrect. Correct answer: ${q.correct_answer}`}
                                {q.explanation ? ` — ${q.explanation}` : ""}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                } else if (item.type === "video") {
                  return (
                    <div
                      key={index}
                      className="aspect-video w-full rounded-xl overflow-hidden shadow-lg bg-black"
                    >
                      <div className="w-full h-full flex items-center justify-center text-white text-sm sm:text-base">
                        YouTube Player: {item.contents}
                      </div>
                    </div>
                  );
                }
                return null;
              })
            )}
            {videoIds.length > 0 && (
              <div className="mt-8 space-y-4">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                  Related Video Tutorials
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {videoIds.slice(0, 4).map((videoId, idx) => (
                    <div
                      key={idx}
                      className="aspect-video w-full rounded-xl overflow-hidden shadow-lg"
                    >
                      <iframe
                        width="100%"
                        height="100%"
                        src={`https://www.youtube.com/embed/${videoId}`}
                        title={`Tutorial video ${idx + 1}`}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      ></iframe>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Lesson;

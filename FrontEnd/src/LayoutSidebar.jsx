import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth0 } from "@auth0/auth0-react";
import {
  X,
  ChevronDown,
  ChevronRight,
  PlayCircle,
  CheckCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

function LayoutSidebar({ isOpen, setIsOpen, courseId, lessonId }) {
  const { getAccessTokenSilently } = useAuth0();
  const activeLessonId = lessonId;
  const navigate = useNavigate();

  const [courseData, setCourseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedModules, setExpandedModules] = useState({});
  useEffect(() => {
    if (!courseId) return;

    const fetchCourseDetails = async () => {
      try {
        setLoading(true);
        const token = await getAccessTokenSilently();
        const res = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/${courseId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setCourseData(res.data);
        if (res.data.modules) {
          const initialExpanded = {};
          res.data.modules.forEach((mod) => {
            if (
              activeLessonId &&
              mod.lessons.some((l) => l._id === activeLessonId)
            ) {
              initialExpanded[mod._id] = true;
            }
          });
          if (!activeLessonId && res.data.modules.length > 0) {
            initialExpanded[res.data.modules[0]._id] = true;
          }
          setExpandedModules((prev) => ({ ...prev, ...initialExpanded }));
        }
      } catch (error) {
        console.error("Error fetching course details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourseDetails();
  }, [courseId, activeLessonId, getAccessTokenSilently]);
  const toggleModule = (modId) => {
    setExpandedModules((prev) => ({
      ...prev,
      [modId]: !prev[modId],
    }));
  };
  const handleLessonClick = (modId, lessId) => {
    navigate(`/course/${courseId}/${modId}/${lessId}`);
    if (window.innerWidth < 1024) setIsOpen(false);
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`
        fixed top-0 left-0 z-50 h-screen transition-transform duration-300 ease-in-out bg-slate-900 text-white border-r border-slate-800
        ${isOpen ? "translate-x-0 w-full sm:w-80" : "-translate-x-full"} 
        lg:translate-x-0 lg:w-64 lg:top-20 lg:h-[calc(100vh-5rem)]
      `}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 lg:hidden border-b border-slate-700">
            <span className="font-bold text-lg">Course Content</span>
            <button onClick={() => setIsOpen(false)}>
              <X size={28} />
            </button>
          </div>

          {courseData && (
            <div className="p-4 border-b border-slate-800 bg-slate-800/50">
              <h2 className="font-bold text-md leading-tight text-orange-400">
                {courseData.title}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                {courseData.modules?.length || 0} Modules
              </p>
            </div>
          )}

          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {loading ? (
              <div className="p-8 text-center text-slate-500 animate-pulse">
                Loading curriculum...
              </div>
            ) : !courseData ? (
              <div className="p-8 text-center text-slate-500">
                Course not found
              </div>
            ) : (
              <div className="divide-y divide-slate-800">
                {courseData.modules?.map((mod, index) => (
                  <div key={mod._id} className="bg-slate-900">
                    <button
                      onClick={() => toggleModule(mod._id)}
                      className="w-full flex items-center justify-between p-4 hover:bg-slate-800 transition-colors text-left"
                    >
                      <div>
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                          Module {index + 1}
                        </span>
                        <h3 className="text-sm font-semibold text-slate-200 mt-0.5">
                          {mod.title}
                        </h3>
                      </div>
                      {expandedModules[mod._id] ? (
                        <ChevronDown size={18} className="text-slate-400" />
                      ) : (
                        <ChevronRight size={18} className="text-slate-400" />
                      )}
                    </button>

                    {expandedModules[mod._id] && (
                      <div className="bg-slate-950/50 pb-2">
                        {mod.lessons?.map((less, lIndex) => {
                          const isActive = less._id === activeLessonId;
                          return (
                            <div
                              key={less._id}
                              onClick={() =>
                                handleLessonClick(mod._id, less._id)
                              }
                              className={`
                                flex items-center gap-3 px-4 py-3 cursor-pointer border-l-4 transition-all
                                ${
                                  isActive
                                    ? "border-orange-500 bg-orange-500/10 text-orange-400"
                                    : "border-transparent hover:bg-slate-800/50 text-slate-400 hover:text-slate-200"
                                }
                              `}
                            >
                              {less.isEnriched ? (
                                <CheckCircle
                                  size={16}
                                  className={
                                    isActive
                                      ? "text-orange-500"
                                      : "text-green-500"
                                  }
                                />
                              ) : (
                                <PlayCircle
                                  size={16}
                                  className={
                                    isActive
                                      ? "text-orange-500"
                                      : "text-slate-600"
                                  }
                                />
                              )}

                              <div className="flex-1">
                                <p
                                  className={`text-sm ${
                                    isActive ? "font-medium" : ""
                                  }`}
                                >
                                  {lIndex + 1}. {less.title}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

export default LayoutSidebar;

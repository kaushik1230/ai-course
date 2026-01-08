import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth0 } from "@auth0/auth0-react";
import { Loader2 } from "lucide-react";

function CourseCard({ item }) {
  const navigate = useNavigate();
  const { getAccessTokenSilently } = useAuth0();
  const [loading, setLoading] = useState(false);

  const handleClick = async (e) => {
    e.stopPropagation();
    setLoading(true);

    try {
      const token = await getAccessTokenSilently();
      const res = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/${item._id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const courseDetails = res.data;

      if (
        courseDetails.modules &&
        courseDetails.modules.length > 0 &&
        courseDetails.modules[0].lessons &&
        courseDetails.modules[0].lessons.length > 0
      ) {
        const firstModuleId = courseDetails.modules[0]._id;
        const firstLessonId = courseDetails.modules[0].lessons[0]._id;

        navigate(`/course/${item._id}/${firstModuleId}/${firstLessonId}`);
      } else {
        alert("This course has no lessons yet.");
      }
    } catch (error) {
      console.error("Failed to fetch course details:", error);
      alert("Could not open course.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={!loading ? handleClick : undefined}
      className={`
        relative w-full h-auto min-h-[200px] sm:min-h-[220px] max-w-[280px] sm:max-w-[300px] bg-white rounded-xl shadow-md 
        p-4 sm:p-6 flex flex-col justify-between border border-gray-100 transition-all
        ${
          loading
            ? "opacity-70 cursor-wait"
            : "hover:shadow-xl cursor-pointer hover:-translate-y-1"
        }
      `}
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/50 rounded-xl z-10">
          <Loader2 className="animate-spin text-orange-500 w-6 sm:w-8 h-6 sm:h-8" />
        </div>
      )}

      <div>
        <h3 className="text-base sm:text-lg font-bold text-gray-800 line-clamp-2 mb-2">
          {item.title}
        </h3>
        <p className="text-xs sm:text-sm text-gray-500 line-clamp-3">
          {item.description}
        </p>
      </div>

      <div className="mt-4 pt-3 sm:pt-4 border-t border-gray-50 flex justify-between items-center gap-2">
        <span className="text-xs text-gray-400 truncate">
          {new Date(item.createdAt).toLocaleDateString()}
        </span>
        <span className="text-orange-500 text-xs sm:text-sm font-semibold whitespace-nowrap">
          {loading ? "Loading..." : "Continue →"}
        </span>
      </div>
    </div>
  );
}

export default CourseCard;

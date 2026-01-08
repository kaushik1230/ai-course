import React from "react";
import Dashboardnavbar from "./Dashboardnavbar";
import Lesson from "./Lesson";
import { useState } from "react";
import LayoutSidebar from "./LayoutSidebar";
import { useParams } from "react-router";
import { Menu } from "lucide-react";

function LessonLayout() {
  const { courseId, lessonId } = useParams();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="relative w-full min-h-screen bg-white pt-16 sm:pt-20">
      <Dashboardnavbar></Dashboardnavbar>
      <div className="flex w-full">
        <LayoutSidebar
          courseId={courseId}
          lessonId={lessonId}
          setIsOpen={setIsSidebarOpen}
          isOpen={isSidebarOpen}
        />
        <div className="flex-1 relative w-full">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="fixed bottom-6 right-6 lg:hidden z-[60] bg-orange-500 hover:bg-orange-600 text-white rounded-full p-3 shadow-lg transition-all active:scale-95"
            aria-label="Toggle sidebar"
          >
            <Menu size={24} />
          </button>
          <Lesson courseId={courseId} lessonId={lessonId} />
        </div>
      </div>
    </div>
  );
}

export default LessonLayout;

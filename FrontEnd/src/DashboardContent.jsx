import React, { useState } from "react";
import axios from "axios";
import { useAuth0 } from "@auth0/auth0-react";
import AllCourse from "./AllCourse";

function DashboardContent() {
  const { getAccessTokenSilently } = useAuth0();
  const [loading, setLoading] = useState(false);
  const [refreshFlag, setRefreshFlag] = useState(0);

  const [form, setForm] = useState({
    name: "",
    description: "",
    noOfModules: "1",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCourse = async () => {
    if (!form.name.trim() || !form.description.trim()) {
      alert("Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      const token = await getAccessTokenSilently();
      const data = {
        topic: form.name,
        description: form.description,
        moduleCount: parseInt(form.noOfModules),
      };
      await axios.post(`${import.meta.env.VITE_BACKEND_URL}/`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      alert("Course created successfully!");
      setForm({ name: "", description: "", noOfModules: "1" });
      console.log({ ...data });
      console.log(token);
      setRefreshFlag((n) => n + 1);
    } catch (e) {
      console.error(e);
      alert(
        e.response?.data?.message ||
          "Failed to create course. Is the server running?"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-start gap-8 px-4 sm:px-6 py-6 sm:py-8 bg-gradient-to-b from-SunYellow to-Salmon">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl p-6 sm:p-8 md:p-10 border border-gray-100">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
          Create New Course
        </h2>
        <p className="text-gray-500 text-sm sm:text-base mb-8">
          Fill in the details below to generate your AI course.
        </p>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-Orange mb-4"></div>
            <p className="text-Orange font-medium text-sm sm:text-base">
              Generating your course content...
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label
                className="text-xs sm:text-sm font-semibold text-gray-700"
                htmlFor="topicName"
              >
                Course Name
              </label>
              <input
                id="topicName"
                name="name"
                type="text"
                placeholder="e.g. Advanced React Patterns"
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-Orange focus:outline-none transition text-sm sm:text-base"
                onChange={handleChange}
                value={form.name}
                autoComplete="off"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                className="text-xs sm:text-sm font-semibold text-gray-700"
                htmlFor="courseDescription"
              >
                Course Description
              </label>
              <textarea
                name="description"
                rows="4"
                id="courseDescription"
                placeholder="Describe what this course is about..."
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-Orange focus:outline-none transition resize-none text-sm sm:text-base"
                onChange={handleChange}
                value={form.description}
                autoComplete="off"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="noOfModules"
                className="text-xs sm:text-sm font-semibold text-gray-700"
              >
                Number of Modules
              </label>
              <select
                id="noOfModules"
                name="noOfModules"
                value={form.noOfModules}
                onChange={handleChange}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-Orange focus:outline-none transition appearance-none cursor-pointer text-sm sm:text-base"
              >
                {[1, 2, 3, 4, 5, 6].map((num) => (
                  <option key={num} value={num}>
                    {num} Modules
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleCourse}
              disabled={loading}
              className="mt-4 w-full bg-gradient-to-r from-Orange to-Salmon text-white font-bold py-2 sm:py-3 px-6 rounded-lg shadow-lg hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 text-sm sm:text-base"
            >
              Create Course
            </button>
          </div>
        )}
      </div>
      <AllCourse refreshFlag={refreshFlag} />
    </div>
  );
}

export default DashboardContent;

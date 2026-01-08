import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth0 } from "@auth0/auth0-react";
import CourseCard from "./CourseCard";

function AllCourse({ refreshFlag = 0 }) {
  const { getAccessTokenSilently } = useAuth0();
  const [userCourses, setUserCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const token = await getAccessTokenSilently();

        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        setUserCourses([...res.data]);
      } catch (error) {
        console.error("Error fetching courses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, [getAccessTokenSilently, refreshFlag]);

  if (loading)
    return (
      <div className="p-4 text-center text-gray-600 text-sm sm:text-base">
        Loading your courses...
      </div>
    );

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
      {userCourses.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6 justify-items-center max-w-full">
          {userCourses.map((item) => (
            <CourseCard key={item._id} item={item} />
          ))}
        </div>
      ) : (
        <div className="text-center text-gray-500 text-sm sm:text-base py-12">
          No courses found. Create one above!
        </div>
      )}
    </div>
  );
}

export default AllCourse;

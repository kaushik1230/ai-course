import "./App.css";
import { useAuth0 } from "@auth0/auth0-react";
import LoginButton from "./LoginButton";
import { useEffect } from "react";
import logo from "/CourseCatalyst.png";
import { useNavigate } from "react-router";

function App() {
  const { isAuthenticated, isLoading, error } = useAuth0();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-xl font-semibold text-gray-600 animate-pulse">
          Loading...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
        <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-red-500 max-w-sm w-full">
          <div className="font-bold text-red-600 text-lg mb-1">Oops!</div>
          <div className="text-sm text-gray-500 wrap-break-words">
            {error.message}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-r from-BrightYellow to-Orange p-4">
      <div className="w-full max-w-md h-auto bg-Salmon p-6 sm:p-8 md:p-10 rounded-xl shadow-2xl flex flex-col items-center justify-center text-center">
        <img
          src={logo}
          alt="Logo"
          className="rounded-2xl shadow-md mb-6 w-24 h-24 sm:w-28 sm:h-28"
        />

        <h1 className="font-roboto text-2xl sm:text-3xl font-bold mb-2 text-gray-800">
          Welcome to
        </h1>
        <h2 className="font-roboto text-xl sm:text-2xl mb-6 sm:mb-8 text-gray-900">
          AI Course Buddy
        </h2>

        {!isAuthenticated && (
          <div className="w-full">
            <p className="font-roboto mb-6 text-gray-700 text-sm sm:text-base">
              Get started by signing in to your account
            </p>
            <div className="flex justify-center">
              <LoginButton />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

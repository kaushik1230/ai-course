import React from "react";
import { useAuth0 } from "@auth0/auth0-react";
import LogoutButton from "./LogoutButton";

function Dashboardnavbar({ setUser }) {
  const { user, isAuthenticated } = useAuth0();

  return (
    <div className="fixed top-0 left-0 right-0 z-30 w-full flex flex-row items-center justify-between bg-gradient-to-r from-BrightYellow to-Orange px-3 sm:px-6 py-2 sm:py-3 shadow-2xl">
      {isAuthenticated && user && (
        <img
          src={
            user.picture ||
            `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='110' height='110' viewBox='0 0 110 110'%3E%3Ccircle cx='55' cy='55' r='55' fill='%2363b3ed'/%3E%3Cpath d='M55 50c8.28 0 15-6.72 15-15s-6.72-15-15-15-15 6.72-15 15 6.72 15 15 15zm0 7.5c-10 0-30 5.02-30 15v3.75c0 2.07 1.68 3.75 3.75 3.75h52.5c2.07 0 3.75-1.68 3.75-3.75V72.5c0-9.98-20-15-30-15z' fill='%23fff'/%3E%3C/svg%3E`
          }
          alt={user.name || "User"}
          className="w-10 h-10 rounded-full object-cover border-2 border-Salmon shadow-sm"
          title={user.name}
        />
      )}
      <LogoutButton></LogoutButton>
    </div>
  );
}

export default Dashboardnavbar;

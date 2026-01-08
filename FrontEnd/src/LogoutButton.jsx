import { useAuth0 } from "@auth0/auth0-react";

const LogoutButton = () => {
  const { logout } = useAuth0();
  return (
    <button
      onClick={() =>
        logout({ logoutParams: { returnTo: window.location.origin } })
      }
      className="outline-solid px-4 sm:px-6 py-2 sm:py-3 rounded-full bg-SunYellow hover:bg-opacity-90 transition-all active:scale-95 text-sm sm:text-base font-medium"
    >
      Log Out
    </button>
  );
};

export default LogoutButton;

import { useAuth0 } from "@auth0/auth0-react";

const LoginButton = () => {
  const { loginWithRedirect } = useAuth0();
  return (
    <button
      onClick={() => loginWithRedirect()}
      className="outline-solid p-4 rounded-3xl bg-SunYellow"
    >
      Log In
    </button>
  );
};

export default LoginButton;

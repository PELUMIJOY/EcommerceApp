import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { loginSuccess } from "../app/authSlice";
import { getCurrentSession } from "./auth-client";
// import { getCurrentSession } from "../utils/auth-client";

export const useAuthCheck = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const session = await getCurrentSession();
        
        if (session?.data?.user) {
          // User has a valid session
          dispatch(
            loginSuccess({
              user: {
                ...session.data.user,
                id: session.data.user.id,
              },
              token: session.data.session?.token,
            })
          );
        }
      } catch (error) {
        console.error("Auth check error:", error);
      }
    };

    checkAuth();
  }, [dispatch]);
};
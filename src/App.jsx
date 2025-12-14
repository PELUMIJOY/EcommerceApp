import React from "react";
import { RouterProvider, createBrowserRouter } from "react-router-dom";
import routes from "./routes/Routes";
import { Provider, useSelector } from "react-redux";
import { store } from "./app/store";
import { useAuthCheck } from "./utils/Hooks";

const router = createBrowserRouter(routes);
const AppContent = () => {
  useAuthCheck();
  const user = useSelector((state) => state.auth.user);
  useSocket(user); // Initialize socket connection

  return <RouterProvider router={router} />;
};
const App = () => {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
};

export default App;

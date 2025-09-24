import React from "react";
import { RouterProvider, createBrowserRouter } from "react-router-dom";
import routes from "./routes/Routes";
import { Provider } from "react-redux";
import { store } from "./app/store";
import { useAuthCheck } from "./utils/Hooks";

const router = createBrowserRouter(routes);

const App = () => {
  useAuthCheck()
  return (
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  );
};

export default App;

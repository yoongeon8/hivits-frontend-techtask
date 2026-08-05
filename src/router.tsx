import { createBrowserRouter } from "react-router-dom";
import { SearchPage } from "./pages/SearchPage";
import { BookDetailPage } from "./pages/BookDetailPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <SearchPage />,
  },
  {
    path: "/book/:id",
    element: <BookDetailPage />,
  },
]);

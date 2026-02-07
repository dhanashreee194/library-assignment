import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import BooksPage from "../components/books/BooksPage";
import { mock } from "./mockApi";

describe("BooksPage", () => {
  beforeEach(() => {
    mock.reset();
  });

  test("loads and displays books", async () => {
    mock.onGet("/books").reply(200, [
      {
        id: 1,
        title: "Bhagavad Gita",
        author: "Vyasa",
        quantity: 10,
        available_count: 8,
      },
    ]);

    render(<BooksPage />);

    await waitFor(() => {
      expect(screen.getByText("Bhagavad Gita")).toBeInTheDocument();
    });
  });

  test("adds new book", async () => {
    mock.onGet("/books").reply(200, []);
    mock.onPost("/books").reply(200, {
      id: 2,
      title: "Ramayana",
      author: "Valmiki",
      quantity: 5,
      available_count: 5,
    });

    render(<BooksPage />);

    await userEvent.type(screen.getByLabelText(/title/i), "Ramayana");

    await userEvent.type(screen.getByLabelText(/author/i), "Valmiki");

    await userEvent.type(screen.getByLabelText(/quantity/i), "5");

    await userEvent.click(screen.getByText("Add"));

    await waitFor(() => {
      expect(mock.history.post.length).toBe(1);
    });
  });
});

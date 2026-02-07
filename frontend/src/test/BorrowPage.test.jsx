import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BorrowPage from "../components/borrow/BorrowPage";
import { mock } from "./mockApi";

describe("BorrowPage", () => {
  beforeEach(() => {
    mock.reset();

    // Setup mock API responses
    mock
      .onGet("/members")
      .reply(200, [{ id: 1, name: "Dhanashree", email: "d@test.com" }]);

    mock.onGet("/books").reply(200, [
      {
        id: 1,
        title: "Gita",
        author: "Vyasa",
        quantity: 2,
        available_count: 2,
      },
    ]);

    mock.onGet("/members/1/loans").reply(200, []);

    mock.onPost("/borrow").reply(200, {
      message: "Book borrowed successfully",
    });

    mock.onPost("/return").reply(200, {
      message: "Book returned",
    });
  });

  // Test loading books and users
  test("loads users and books", async () => {
    render(<BorrowPage />);

    // Verify user is loaded
    expect(await screen.findByText("Dhanashree")).toBeInTheDocument();

    const bookSelect = screen.getAllByRole("combobox")[1];
    await userEvent.click(bookSelect);

    const listbox = await screen.findByRole("listbox");

    const options = within(listbox);

    expect(options.getByText(/Gita/)).toBeInTheDocument();
  });

  // Test borrowing a book workflow
  test("borrows a book", async () => {
    const user = userEvent.setup();

    render(<BorrowPage />);

    // Wait for initial data load
    await screen.findByText("Dhanashree");

    const userSelect = screen.getAllByRole("combobox")[0];
    await user.click(userSelect);

    const userListbox = await screen.findByRole("listbox");
    await user.click(within(userListbox).getByText("Dhanashree"));

    const bookSelect = screen.getAllByRole("combobox")[1];
    await user.click(bookSelect);

    const bookListbox = await screen.findByRole("listbox");
    await user.click(within(bookListbox).getByText(/Gita/));

    const borrowBtn = screen.getByRole("button", {
      name: /borrow/i,
    });

    expect(borrowBtn).not.toBeDisabled();

    await user.click(borrowBtn);

    await waitFor(() => {
      expect(mock.history.post.length).toBeGreaterThan(0);
    });
  });
});

import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import UsersPage from "../components/users/UsersPage";
import { mock } from "./mockApi";

describe("UsersPage", () => {
  beforeEach(() => {
    mock.reset();
  });

  test("loads users", async () => {
    mock
      .onGet("/members")
      .reply(200, [{ id: 1, name: "Ramesh", email: "r@gmail.com" }]);

    render(<UsersPage />);

    await waitFor(() => {
      expect(screen.getByText("Ramesh")).toBeInTheDocument();
    });
  });

  test("adds user", async () => {
    mock.onGet("/members").reply(200, []);
    mock.onPost("/members").reply(200, {
      id: 2,
      name: "Suresh",
      email: "s@gmail.com",
    });

    render(<UsersPage />);

    await userEvent.type(screen.getByLabelText(/name/i), "Suresh");

    await userEvent.type(screen.getByLabelText(/email/i), "s@gmail.com");

    await userEvent.click(screen.getByText("Add"));

    await waitFor(() => {
      expect(mock.history.post.length).toBe(1);
    });
  });
});

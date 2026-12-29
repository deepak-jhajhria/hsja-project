import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { axe, toHaveNoViolations } from "jest-axe";
import { EmptyState } from "../empty-state";
import { ErrorState } from "../error-state";
import { FormField } from "../form-field";
import { LoadingState } from "../loading-state";
import { StatusBadge } from "../status-badge";

expect.extend(toHaveNoViolations);

describe("shared foundation components", () => {
  it("associates form labels with their controls and shows validation messages", () => {
    render(
      <FormField id="student-email" label="Email address" required hint="Use your registered email" error="Email is required">
        <input id="student-email" name="email" aria-invalid="true" />
      </FormField>,
    );

    expect(screen.getByLabelText("Email address *")).toBeInTheDocument();
    expect(screen.getByText("Use your registered email")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Email is required");
  });

  it("renders an accessible empty state", () => {
    render(<EmptyState title="No students" description="Students will appear here." />);
    expect(screen.getByRole("heading", { name: "No students" })).toBeInTheDocument();
  });

  it("renders loading and error states with status semantics", () => {
    const { rerender } = render(<LoadingState label="Loading students" />);
    expect(screen.getByRole("status", { name: "Loading students" })).toBeInTheDocument();

    rerender(<ErrorState title="Unable to load students" description="Try again later." />);
    expect(screen.getByRole("alert")).toHaveTextContent("Unable to load students");
  });

  it("normalizes status labels without changing the supplied status value", () => {
    render(<StatusBadge status="IN_REVIEW" />);
    expect(screen.getByText("IN REVIEW")).toBeInTheDocument();
  });

  it("keeps the empty state free of detectable accessibility violations", async () => {
    const { container } = render(<EmptyState title="No records found" />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

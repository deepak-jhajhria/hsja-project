import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FormField } from "../form-field";
import { FormSection } from "../form-section";
import { ValidationSummary } from "../validation-summary";
import { Stepper } from "../stepper";
import { SearchInput } from "../search-input";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

describe("Phase 2 reusable form system", () => {
  it("connects labels, hints and errors to the actual input", () => {
    render(
      <FormField id="email" label="Email" required hint="Work email" error="Email is required">
        <input />
      </FormField>,
    );
    const input = screen.getByLabelText("Email");
    expect(input).toHaveAttribute("id", "email");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-required", "true");
    expect(input).toHaveAttribute("aria-describedby", "email-hint email-error");
  });

  it("renders form sections as responsive fieldsets", () => {
    render(<FormSection title="Personal details"><input aria-label="First name" /><input aria-label="Last name" /></FormSection>);
    expect(screen.getByRole("group", { name: "Personal details" })).toBeInTheDocument();
    expect(screen.getByLabelText("First name")).toBeInTheDocument();
  });

  it("summarizes validation errors with links to invalid controls", () => {
    render(<ValidationSummary issues={[{ field: "email", label: "Email", message: "Enter a valid email" }]} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid email");
    expect(screen.getByRole("link", { name: "Email" })).toHaveAttribute("href", "#email");
  });

  it("marks the active step in a responsive stepper", () => {
    render(<Stepper currentStep={1} steps={[{ id: "one", label: "Account" }, { id: "two", label: "Profile" }]} />);
    expect(screen.getByRole("navigation", { name: "Form progress" })).toBeInTheDocument();
    expect(screen.getByText("Profile").closest("li")).toHaveAttribute("aria-current", "step");
  });

  it("updates and clears the search input", async () => {
    const user = userEvent.setup();
    function SearchHarness() {
      const [value, setValue] = React.useState("");
      return <SearchInput value={value} onChange={setValue} onClear={() => setValue("")} placeholder="Search students" />;
    }
    render(<SearchHarness />);
    await user.type(screen.getByRole("searchbox", { name: "Search students" }), "Asha");
    expect(screen.getByRole("searchbox", { name: "Search students" })).toHaveValue("Asha");
    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getByRole("searchbox", { name: "Search students" })).toHaveValue("");
  });

  it("exposes native accessible checkbox, switch, radio and textarea controls", () => {
    render(
      <>
        <Checkbox aria-label="Accept terms" />
        <Switch aria-label="Enable notifications" />
        <RadioGroup name="status" label="Status" options={[{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }]} />
        <Textarea aria-label="Notes" />
      </>,
    );
    expect(screen.getByRole("checkbox", { name: "Accept terms" })).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Enable notifications" })).toBeInTheDocument();
    expect(screen.getByRole("radiogroup", { name: "Status" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Notes" })).toBeInTheDocument();
  });
});

import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { AnalyticsChart } from "../analytics-chart";

describe("shared AnalyticsChart", () => {
  it("renders an accessible chart when data is available", () => {
    render(
      <AnalyticsChart
        label="Monthly enrolments"
        categoryKey="month"
        data={[{ month: "Jan", enrolments: 12 }]}
        series={[{ dataKey: "enrolments", label: "Enrolments", color: "#2563eb" }]}
      />,
    );
    expect(screen.getByRole("img", { name: "Monthly enrolments" })).toBeInTheDocument();
  });

  it.each(["bar", "line", "area"] as const)("supports the %s chart variant", (type) => {
    render(
      <AnalyticsChart
        label={`${type} chart`}
        categoryKey="month"
        data={[{ month: "Jan", enrolments: 12 }]}
        series={[{ dataKey: "enrolments", label: "Enrolments", color: "#123D32" }]}
        type={type}
      />,
    );
    expect(screen.getByRole("img", { name: `${type} chart` })).toBeInTheDocument();
  });

  it("renders a loading state", () => {
    render(
      <AnalyticsChart
        label="Monthly enrolments"
        categoryKey="month"
        data={[]}
        series={[{ dataKey: "enrolments", label: "Enrolments", color: "#2563eb" }]}
        loading
      />,
    );
    expect(screen.getByRole("status", { name: "Loading Monthly enrolments" })).toBeInTheDocument();
  });

  it("renders an empty state when no records exist", () => {
    render(
      <AnalyticsChart
        label="Monthly enrolments"
        categoryKey="month"
        data={[]}
        series={[{ dataKey: "enrolments", label: "Enrolments", color: "#2563eb" }]}
      />,
    );
    expect(screen.getByRole("heading", { name: "No chart data is available yet." })).toBeInTheDocument();
  });

  it("exposes chart errors accessibly", () => {
    render(
      <AnalyticsChart
        label="Monthly enrolments"
        categoryKey="month"
        data={[]}
        series={[]}
        error="Unable to load analytics."
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Unable to load analytics.");
  });
});

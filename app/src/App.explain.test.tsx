// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import App from "./App";

afterEach(cleanup);

function setTimes(start: string, end: string) {
  fireEvent.change(screen.getByLabelText("Start time"), { target: { value: start } });
  fireEvent.change(screen.getByLabelText("End time"), { target: { value: end } });
}

function check(start: string, end: string) {
  setTimes(start, end);
  fireEvent.click(screen.getByRole("button", { name: "Check availability" }));
}

function explain() {
  fireEvent.click(screen.getByRole("button", { name: "Explain availability" }));
}

describe("Explain availability in the page (Practice #11, AC5)", () => {
  it("UI-E1: shows a labelled AI explanation under the confirmed Available status", async () => {
    render(<App mockDelayMs={0} />);
    check("11:00", "12:00");
    explain();

    expect(await screen.findByText("AI-generated explanation (Mock adapter)")).toBeTruthy();
    expect(
      screen.getByText(
        "Good news: Room A101 is free from 11:00 to 12:00. No existing booking or block stops this request."
      )
    ).toBeTruthy();
    expect(screen.getByText("Available")).toBeTruthy();
    expect(screen.getByText("Room A101 is available 11:00–12:00.")).toBeTruthy();
  });

  it("UI-E2: explains an overlap and keeps the Unavailable status", async () => {
    render(<App mockDelayMs={0} />);
    check("10:30", "11:30");
    explain();

    expect(await screen.findByText(/because another booking overlaps this time/)).toBeTruthy();
    expect(screen.getByText("Unavailable")).toBeTruthy();
    expect(screen.getByText("Room A101 is already booked 10:00–11:00.")).toBeTruthy();
  });

  it("UI-E9: a simulated API failure shows the standard explanation and the same status", async () => {
    render(<App mockDelayMs={0} />);
    check("10:30", "11:30");
    fireEvent.change(screen.getByLabelText("Mock adapter mode (demo only)"), {
      target: { value: "api-error" },
    });
    explain();

    expect(await screen.findByText("Standard explanation (AI explanation unavailable)")).toBeTruthy();
    expect(screen.getByText("The requested time overlaps an existing booking.")).toBeTruthy();
    expect(screen.getByText("Reason: the AI service returned an error.")).toBeTruthy();
    expect(screen.getByText("Unavailable")).toBeTruthy();
    expect(screen.getByText("Room A101 is already booked 10:00–11:00.")).toBeTruthy();
  });

  it("UI-E8: a timeout shows the standard explanation and the same status", async () => {
    render(<App mockDelayMs={0} explainTimeoutMs={30} />);
    check("11:00", "12:00");
    fireEvent.change(screen.getByLabelText("Mock adapter mode (demo only)"), {
      target: { value: "timeout" },
    });
    explain();

    expect(await screen.findByText("Reason: the AI service did not answer in time.")).toBeTruthy();
    expect(screen.getByText("Available")).toBeTruthy();
  });

  it("R-F1: choosing another room hides the explanation written for the previous room", async () => {
    render(<App mockDelayMs={0} />);
    check("11:00", "12:00");
    explain();
    expect(await screen.findByText(/Good news: Room A101 is free/)).toBeTruthy();

    fireEvent.click(screen.getByRole("radio", { name: /Lab C303/ }));

    expect(screen.getByText("Lab C303 is blocked and cannot be booked.")).toBeTruthy();
    expect(screen.queryByText(/Good news: Room A101 is free/)).toBeNull();
  });

  it("R-F2: a late answer for an earlier check is not shown under a newer check", async () => {
    render(<App mockDelayMs={60} />);
    check("11:00", "12:00");
    explain(); // answer arrives after 60 ms
    check("10:30", "11:30"); // the user checks a new time before it arrives

    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(screen.getByText("Room A101 is already booked 10:00–11:00.")).toBeTruthy();
    expect(screen.queryByText(/Good news: Room A101 is free from 11:00 to 12:00/)).toBeNull();
  });

  it("R-A2: leaving and coming back while an answer is pending does not leave the button stuck", async () => {
    render(<App mockDelayMs={60} />);
    check("11:00", "12:00");
    explain(); // answer arrives after 60 ms
    fireEvent.click(screen.getByRole("radio", { name: /Room B202/ })); // cancels the call
    fireEvent.click(screen.getByRole("radio", { name: /Room A101/ })); // same request as before

    await new Promise((resolve) => setTimeout(resolve, 150));
    const button = screen.getByRole("button", { name: /Explain availability|Explaining/ });
    expect(button.textContent).toBe("Explain availability");
    expect((button as HTMLButtonElement).disabled).toBe(false);

    explain();
    expect(await screen.findByText(/Good news: Room A101 is free from 11:00 to 12:00/)).toBeTruthy();
  });

  it("UI-E6: an empty start time gives no explanation and keeps the form's refusal", async () => {
    render(<App mockDelayMs={0} />);
    check("", "12:00");
    explain();

    expect(await screen.findByText("No explanation")).toBeTruthy();
    expect(screen.getByText("Please enter a start time.")).toBeTruthy();
    expect(screen.getByText("Unavailable")).toBeTruthy();
  });
});

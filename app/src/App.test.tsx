// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import App from "./App";

afterEach(cleanup);

function setTimes(start: string, end: string) {
  fireEvent.change(screen.getByLabelText("Start time"), { target: { value: start } });
  fireEvent.change(screen.getByLabelText("End time"), { target: { value: end } });
}

function chooseRoom(name: string) {
  fireEvent.click(screen.getByRole("radio", { name: new RegExp(name) }));
}

function checkButton() {
  return screen.getByRole("button", { name: "Check availability" });
}

describe("UI behaviour (integration through the rendered page)", () => {
  it("F5-ui: switching the room refreshes the visible result for the same time", () => {
    render(<App />);
    chooseRoom("Room A101");
    setTimes("10:30", "11:30");
    fireEvent.click(checkButton());

    expect(screen.getByText("Room A101 is already booked 10:00–11:00.")).toBeTruthy();
    expect(screen.getByText("Unavailable")).toBeTruthy();

    chooseRoom("Room B202");

    expect(screen.getByText("Room B202 is available 10:30–11:30.")).toBeTruthy();
    expect(screen.getByText("Available")).toBeTruthy();
    expect(screen.queryByText("Room A101 is already booked 10:00–11:00.")).toBeNull();
  });

  it("F4/F5-ui: filtering out the selected room shows the empty state and removes its result", () => {
    render(<App />);
    chooseRoom("Room A101");
    fireEvent.click(checkButton());
    expect(screen.getByText("Room A101 is available 11:00–12:00.")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("Attendees"), { target: { value: "25" } });
    fireEvent.click(screen.getByLabelText("Video conferencing"));

    expect(
      screen.getByText("No rooms match these requirements. Try fewer attendees or less equipment.")
    ).toBeTruthy();
    expect(screen.queryByText("Room A101 is available 11:00–12:00.")).toBeNull();
    expect((checkButton() as HTMLButtonElement).disabled).toBe(true);
  });

  it("F1/F2-ui: capacity plus two equipment items lists only the matching room", () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText("Attendees"), { target: { value: "20" } });
    fireEvent.click(screen.getByLabelText("Projector"));
    fireEvent.click(screen.getByLabelText("Whiteboard"));

    const radios = screen.getAllByRole("radio");
    expect(radios.map((r) => r.id)).toEqual(["room-A101"]);
  });

  it("F3-ui: the blocked lab shows a refusal in a free interval", () => {
    render(<App />);
    chooseRoom("Lab C303");
    setTimes("15:00", "16:00");
    fireEvent.click(checkButton());
    expect(screen.getByText("Lab C303 is blocked and cannot be booked.")).toBeTruthy();
  });

  it("Issue #2 (AC6-ui): a 121-minute request shows the new duration message", () => {
    render(<App />);
    chooseRoom("Room B202");
    setTimes("14:00", "16:01");
    fireEvent.click(checkButton());
    expect(screen.getByText("Unavailable")).toBeTruthy();
    expect(
      screen.getByText("Duration must be between 1 and 120 minutes. You entered 121 minutes.")
    ).toBeTruthy();
  });

  it("changing the time clears the old result instead of showing a stale one", () => {
    render(<App />);
    fireEvent.click(checkButton());
    expect(screen.getByText("Room A101 is available 11:00–12:00.")).toBeTruthy();
    setTimes("10:30", "11:30");
    expect(screen.queryByText("Room A101 is available 11:00–12:00.")).toBeNull();
  });
});

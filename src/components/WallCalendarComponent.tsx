"use client";

import { useState } from "react";

export default function WallCalendarComponent() {
  const [startDate, setStartDate] = useState<number | null>(null);
  const [endDate, setEndDate] = useState<number | null>(null);
  const [note, setNote] = useState("");

  const days = Array.from({ length: 30 }, (_, i) => i + 1);

  const handleClick = (day: number) => {
    if (!startDate) {
      setStartDate(day);
      setEndDate(null);
    } else if (!endDate) {
      if (day < startDate) {
        setEndDate(startDate);
        setStartDate(day);
      } else {
        setEndDate(day);
      }
    } else {
      setStartDate(day);
      setEndDate(null);
    }
  };

  const isInRange = (day: number) => {
    if (startDate && endDate) {
      return day > startDate && day < endDate;
    }
    return false;
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <h1 className="mb-4 text-center text-2xl font-bold">
        Interactive Wall Calendar
      </h1>

      <div className="mb-4">
        <img
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e"
          alt="Calendar hero"
          className="h-40 w-full rounded-xl object-cover"
        />
      </div>

      <div className="mb-4 grid grid-cols-7 gap-2">
        {days.map((day) => (
          <div
            key={day}
            onClick={() => handleClick(day)}
            className={`cursor-pointer rounded-lg border p-3 text-center hover:bg-gray-200 ${
              day === startDate || day === endDate ? "bg-blue-500 text-white" : ""
            } ${isInRange(day) ? "bg-blue-200" : ""}`}
          >
            {day}
          </div>
        ))}
      </div>

      <div className="mb-4 text-center">
        <p>
          {startDate && endDate
            ? `Selected: ${startDate} - ${endDate}`
            : startDate
            ? `Start: ${startDate}`
            : "Select a range"}
        </p>
      </div>

      <div className="rounded-xl bg-white p-4 shadow">
        <h2 className="mb-2 font-semibold">Notes</h2>
        <textarea
          className="w-full rounded-lg border p-2"
          rows={4}
          placeholder="Write notes..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>
    </div>
  );
}
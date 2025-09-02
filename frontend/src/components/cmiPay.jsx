import axios from "axios";

let isBooking = false; // prevent double submissions

export async function bookRoom(roomId) {
  if (isBooking) return; // prevent multiple clicks
  isBooking = true;

  try {
    // Send booking request to backend
    const { data } = await axios.post(`http://localhost:8084/api/payments/book/${roomId}`);

    if (!data || typeof data !== "object") {
      throw new Error("Invalid payment data received from server");
    }

    // Use actionUrl from backend if available
    const actionUrl = data.actionUrl || "http://localhost:8084/api/payments/mock-cmi";

    // Redirect user to CMI payment page
    autoPostToCmi(data, actionUrl);
  } catch (err) {
    console.error("Booking failed:", err);
    alert("Failed to initiate payment. Please try again.");
  } finally {
    isBooking = false; // allow future bookings
  }
}

function autoPostToCmi(fields, actionUrl) {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = actionUrl;
  form.style.display = "none";

  Object.entries(fields).forEach(([key, value]) => {
    if (key === "actionUrl") return; // skip actionUrl field
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = key;
    input.value = value;
    form.appendChild(input);
  });

  document.body.appendChild(form);
  form.submit();
  document.body.removeChild(form); // clean up the DOM
}

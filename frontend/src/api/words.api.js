import { API_BASE_URL } from "./client";

//save a word with its context and the u:ai explanation
export async function saveWord(wordData) {
  const response = await fetch(`${API_BASE_URL}/words`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(wordData),
  });

  const data = await response.json();
  if (!response.ok) {
    const message =
      typeof data.detail === "string" ? data.detail : data.detail?.[0].msg;
    throw new Error(message || "Could not save the word");
  }
  return data;
}

// get all saved words
export async function getWords() {
  const response = await fetch(`${API_BASE_URL}/words`);
  return response.json();
}
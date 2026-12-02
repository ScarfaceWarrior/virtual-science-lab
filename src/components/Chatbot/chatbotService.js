const API_URL = "https://virtuallab-ai.gayangowda23.workers.dev";

export async function sendMessage(messages) {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ messages }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to contact V-Lab Assistant.");
    }

    return data.reply;

  } catch (error) {
    console.error("Chatbot error:", error);
    throw error;
  }
}
async function testLiveAsk() {
  const res = await fetch("https://dumroo-rag.vercel.app/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      question: "What is the current price of Bitcoin in 2025?",
      webSearch: true,
    }),
  });
  console.log("Status /api/ask:", res.status);
  const text = await res.text();
  console.log("First 300 chars of response:", text.slice(0, 300));
}

testLiveAsk().catch(console.error);

try {
    const res = await axios.post("/api/summarize", {
      title: article.title,
      description: article.description,
      content: article.content,
    });
    
    // 🔍 Check what's actually coming back
    console.log("PDF summary response:", res.data);
    
    if (res.data.error) {
      console.error("Summary API error:", res.data.error);
    }
    
    summary = res.data.summary || "Summary unavailable.";
  } catch (err) {
    console.error("Summary fetch failed:", err.response?.data || err.message);
  }
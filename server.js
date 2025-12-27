<meta name='viewport' content='width=device-width, initial-scale=1'/><script>import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(express.json());
app.use(express.static("../frontend"));

async function ai(prompt) {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method:"POST",
    headers:{
      "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model:"gpt-4o-mini",
      messages:[
        { role:"system", content:"তুমি একটি বাংলা মুভি AI" },
        { role:"user", content: prompt }
      ]
    })
  });
  const data = await res.json();
  return data.choices[0].message.content.trim();
}

app.post("/search", async (req,res)=>{
  const userInput = req.body.text;

  // AI দিয়ে movie name বের করা
  const movieName = await ai(`
ইউজারের লেখা থেকে মুভির ইংরেজি নাম বের করো। শুধুই নাম লিখবে।
ইনপুট: ${userInput}
  `);

  // OMDb থেকে ডাটা
  const movieRes = await fetch(
    `https://www.omdbapi.com/?t=${encodeURIComponent(movieName)}&apikey=${process.env.OMDB_API_KEY}`
  );
  const movieData = await movieRes.json();

  if(movieData.Response==="False"){
    return res.json({ text:"❌ দুঃখিত, মুভির তথ্য পাওয়া যায়নি" });
  }

  // AI দিয়ে বাংলা ব্যাখ্যা
  const banglaExplain = await ai(`
নিচের তথ্য বাংলায় সুন্দরভাবে ব্যাখ্যা করো:
নাম: ${movieData.Title}
সাল: ${movieData.Year}
অভিনেতা: ${movieData.Actors}
  `);

  res.json({
    text: banglaExplain,
    poster: movieData.Poster
  });
});

app.listen(3000, ()=>console.log("AI Movie Service running"));</script>
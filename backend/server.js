const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

let db = { polls: [] };

app.post("/polls", (req, res) => {
  const { question, options } = req.body;

  if (!question || !options || options.length < 2) {
    return res.status(400).json({ error: "Invalid data" });
  }

  const newPoll = {
    id: Date.now(),
    question,
    options: options.map((opt) => ({ text: opt, votes: 0 })),
    voters: [],
    createdAt: new Date(),
  };

  db.polls.push(newPoll);
  res.json(newPoll);
});

app.get("/polls", (req, res) => {
  res.json(db.polls);
});

app.post("/polls/:id/vote", (req, res) => {
  const poll = db.polls.find((p) => p.id == req.params.id);
  const { optionIndex } = req.body;
  const userId = req.headers["x-user-id"];

  if (!poll) return res.status(404).send("Poll not found");

  if (poll.voters.includes(userId)) {
    return res.status(403).send("Already voted");
  }

  if (optionIndex < 0 || optionIndex >= poll.options.length) {
    return res.status(400).send("Invalid option");
  }

  poll.options[optionIndex].votes += 1;
  poll.voters.push(userId);

  res.json(poll);
});

app.delete("/polls/:id", (req, res) => {
  db.polls = db.polls.filter((p) => p.id != req.params.id);
  res.send("Deleted");
});

app.listen(3000, () => console.log("Server running on port 3000"));

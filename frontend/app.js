let userId = localStorage.getItem("userId");
if (!userId) {
  userId = Date.now();
  localStorage.setItem("userId", userId);
}

const API = "https://voting-app-project.onrender.com";

// CREATE
async function createPoll() {
  const question = document.getElementById("question").value;
  const options = [
    document.getElementById("option1").value,
    document.getElementById("option2").value,
  ];

  await fetch(API + "/polls", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, options }),
  });

  loadPolls();
}

// LOAD
async function loadPolls() {
  const res = await fetch(API + "/polls");
  const polls = await res.json();

  const container = document.getElementById("polls");
  container.innerHTML = "";

  polls.forEach((poll) => {
    let totalVotes = poll.options.reduce((a, b) => a + b.votes, 0);

    let html = `<div class="poll"><h3>${poll.question}</h3>`;

    poll.options.forEach((opt, i) => {
      let percent = totalVotes
        ? ((opt.votes / totalVotes) * 100).toFixed(1)
        : 0;

      html += `
        <button onclick="vote(${poll.id}, ${i})">${opt.text}</button>
        <div class="bar-container">
          <div class="bar" style="width:${percent}%">
            ${percent}% (${opt.votes})
          </div>
        </div>
      `;
    });

    html += `<p>Total Votes: ${totalVotes}</p>
             <button onclick="deletePoll(${poll.id})">Delete</button>
             </div>`;

    container.innerHTML += html;
  });
}

// VOTE
async function vote(id, optionIndex) {
  const res = await fetch(`${API}/polls/${id}/vote`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-user-id": userId,
    },
    body: JSON.stringify({ optionIndex }),
  });

  if (res.status === 403) {
    alert("Already voted!");
  }

  loadPolls();
}

// DELETE
async function deletePoll(id) {
  await fetch(`${API}/polls/${id}`, { method: "DELETE" });
  loadPolls();
}

loadPolls();

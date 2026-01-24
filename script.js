
/* ================================
   GLOBAL DATA (Declared ONCE)
================================ */

let farmers = JSON.parse(localStorage.getItem("farmers")) || [];

let votes = JSON.parse(localStorage.getItem("votes")) || {
  "Candidate A": 0,
  "Candidate B": 0
};

let currentVoter = null;

/* ================================
   ADMIN PAGE PROTECTION
================================ */

if (window.location.pathname.includes("admin.html")) {
  let isAdmin = localStorage.getItem("adminLoggedIn");

  if (!isAdmin) {
    window.location.href = "admin-login.html";
  }
}
/* ================================
   REGISTRATION LOGIC
================================ */

const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", function (e) {
    e.preventDefault();

    let name = document.getElementById("name").value;
    let farmName = document.getElementById("farmName").value;
    let farmerId = document.getElementById("farmerId").value;
    let community = document.getElementById("community").value;
    let age = Number(document.getElementById("age").value);
    let maritalStatus = document.getElementById("maritalStatus").value;
    let gender = document.getElementById("gender").value;
    let photoInput = document.getElementById("photo");
    let message = document.getElementById("message");

    // AGE VALIDATION
    if (age < 20) {
      message.innerText =
        "Registration failed: Farmer must be at least 20 years old.";
      return;
    }

    // DUPLICATE CHECK
    let exists = farmers.find(f => f.farmerId === farmerId);
    if (exists) {
      message.innerText = "Farmer already registered!";
      return;
    }

    // FARMER OBJECT
    let farmer = {
      name,
      farmName,
      farmerId,
      community,
      age,
      gender,
      maritalStatus,
      image: capturedImage,
      hasVoted: false
    };

    farmers.push(farmer);
    localStorage.setItem("farmers", JSON.stringify(farmers));

    message.innerText = "Farmer registered successfully!";
   document.getElementById("registerForm").reset();
  });
}


/* ================================
   VOTING LOGIC
================================ */

// VERIFY FARMER
function verifyFarmer() {
  let voterId = document.getElementById("voterId").value;
  let message = document.getElementById("voteMessage");
  let voteSection = document.getElementById("voteSection");

  let farmer = farmers.find(f => f.farmerId === voterId);

  if (!farmer) {
    message.innerText = "Farmer not registered!";
    return;
  }

  if (farmer.hasVoted) {
    message.innerText = "You have already voted!";
    return;
  }

  currentVoter = farmer;
  voteSection.style.display = "block";
  message.innerText = "Farmer verified. Please cast your vote.";
}

// CAST VOTE
function castVote(candidate) {
  let message = document.getElementById("voteMessage");
  let voteSection = document.getElementById("voteSection");

  votes[candidate]++;
  currentVoter.hasVoted = true;

  localStorage.setItem("votes", JSON.stringify(votes));
  localStorage.setItem("farmers", JSON.stringify(farmers));

  message.innerText = "Vote cast successfully!";
  voteSection.style.display = "none";
}

/* ================================
   ADMIN LOGIC
================================ */

const farmersTable = document.getElementById("farmersTable");

if (farmersTable) {
  // TOTAL FARMERS
  document.getElementById("totalFarmers").innerText = farmers.length;

  // VOTES
  document.getElementById("votesA").innerText = votes["Candidate A"] || 0;
  document.getElementById("votesB").innerText = votes["Candidate B"] || 0;

  // WINNER LOGIC
  let winnerText = "Tie";

  if (votes["Candidate A"] > votes["Candidate B"]) {
    winnerText = "Candidate A";
  } else if (votes["Candidate B"] > votes["Candidate A"]) {
    winnerText = "Candidate B";
  }

  document.getElementById("winner").innerText = winnerText;

  // POPULATE FARMERS TABLE
  farmers.forEach(farmer => {
    let row = document.createElement("tr");

      row.innerHTML = `
     <td>
     <img src="${farmer.image}"
     style="width:50px;height:50px;border-radius:50%;object-fit:cover;">
     </td> 
  <td>${farmer.name}</td>
  <td>${farmer.farmName}</td>
  <td>${farmer.gender}</td>
  <td>${farmer.age}</td>
  <td>${farmer.community}</td>
  <td>${farmer.hasVoted ? "Yes" : "No"}</td>
  <td>
    <button onclick="deleteFarmer('${farmer.farmerId}')">
      Delete
    </button>
  </td>
`;

    farmersTable.appendChild(row);
  });
}
function deleteFarmer(farmerId) {
  if (!confirm("Are you sure you want to delete this farmer?")) return;

  farmers = farmers.filter(f => f.farmerId !== farmerId);
  localStorage.setItem("farmers", JSON.stringify(farmers));

  alert("Farmer deleted successfully!");
  location.reload();
}
// RESET ONLY VOTES
function resetVotes() {
  if (!confirm("Reset all votes?")) return;

  votes = {
    "Candidate A": 0,
    "Candidate B": 0
  };

  farmers.forEach(f => f.hasVoted = false);

  localStorage.setItem("votes", JSON.stringify(votes));
  localStorage.setItem("farmers", JSON.stringify(farmers));

  alert("All votes have been reset!");
  location.reload();
}
// RESET ENTIRE SYSTEM (FARMERS + VOTES)
function resetSystem() {
  if (!confirm("This will delete ALL data. Continue?")) return;

  localStorage.removeItem("farmers");
  localStorage.removeItem("votes");

  alert("Election system reset successfully!");
  location.reload();
}/* ================================
   ADMIN LOGIN LOGIC
================================ */

// ADMIN CREDENTIALS (COURSEWORK STANDARD)
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "Ghost234";

// ADMIN LOGIN FORM
const adminLoginForm = document.getElementById("adminLoginForm");

if (adminLoginForm) {
  adminLoginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    let username = document.getElementById("adminUsername").value;
    let password = document.getElementById("adminPassword").value;
    let message = document.getElementById("loginMessage");

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      localStorage.setItem("adminLoggedIn", "true");
      window.location.href = "admin.html";
    } else {
      message.innerText = "Invalid admin credentials!";
    }
  });
}
// Image Upload Logic for Voter Registration
let capturedImage = "";

const uploadBox = document.getElementById("uploadBox");
const voterImageInput = document.getElementById("voterImage");
const imagePreview = document.getElementById("imagePreview");
const uploadContent = document.getElementById("uploadContent");

if (uploadBox && voterImageInput) {
  uploadBox.addEventListener("click", () => {
    voterImageInput.click();
  });

  voterImageInput.addEventListener("change", () => {
    const file = voterImageInput.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert("Image must not exceed 10MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      capturedImage = reader.result;
      imagePreview.src = capturedImage;
      imagePreview.style.display = "block";
      uploadContent.style.display = "none";
    };
    reader.readAsDataURL(file);
  });
}
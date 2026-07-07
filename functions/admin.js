const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Admin — Business Eye Insights</title>
<style>
  *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    background: #0f172a; color: #f1f5f9; line-height: 1.6;
    padding: 40px 24px;
  }
  .container { max-width: 960px; margin: 0 auto; }

  h1 { font-size: 1.6rem; margin-bottom: 8px; color: #f0b429; }
  p.subtitle { color: #94a3b8; margin-bottom: 32px; }

  .login-box {
    max-width: 360px; margin: 80px auto;
    background: #1e293b; border: 1px solid #334155;
    border-radius: 12px; padding: 32px;
  }
  .login-box h2 { margin-bottom: 20px; font-size: 1.1rem; }
  .login-box label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 4px; }
  .login-box input {
    width: 100%; padding: 10px 14px; margin-bottom: 16px;
    background: #0f172a; border: 1px solid #334155; border-radius: 6px;
    color: #f1f5f9; font-size: 0.95rem;
  }
  .login-box input:focus { outline: none; border-color: #f0b429; }
  .login-box button {
    width: 100%; padding: 12px; background: #f0b429; color: #0f172a;
    border: none; border-radius: 6px; font-size: 0.95rem; font-weight: 600;
    cursor: pointer;
  }
  .login-box button:hover { background: #d49e1a; }
  .login-error { color: #f87171; font-size: 0.85rem; margin-top: 12px; text-align: center; }

  .logout-bar {
    text-align: right; margin-bottom: 20px;
  }
  .logout-bar button {
    background: none; border: 1px solid #334155; color: #94a3b8;
    padding: 6px 16px; border-radius: 6px; cursor: pointer; font-size: 0.85rem;
  }
  .logout-bar button:hover { color: #f1f5f9; border-color: #f1f5f9; }

  table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
  th, td { text-align: left; padding: 10px 14px; border-bottom: 1px solid #334155; }
  th { background: #1e293b; font-weight: 600; color: #94a3b8; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.06em; }
  tr:hover td { background: #1e293b; }
  .empty { color: #64748b; text-align: center; padding: 40px; }

  .badge { display: inline-block; font-size: 0.75rem; padding: 2px 8px; border-radius: 4px; font-weight: 600; }
  .badge-active { background: rgba(74, 222, 128, 0.15); color: #4ade80; }

  table th:nth-child(1), table td:nth-child(1) { width: 60px; }
  table th:nth-child(6), table td:nth-child(6) { width: 170px; }

  @media (max-width: 640px) {
    table, thead, tbody, tr, th, td { display: block; }
    thead tr { display: none; }
    td { padding: 8px 12px; border: none; }
    td::before { content: attr(data-label); display: block; font-size: 0.75rem; font-weight: 600; color: #94a3b8; text-transform: uppercase; margin-bottom: 2px; }
    tr { background: #1e293b; border: 1px solid #334155; border-radius: 8px; padding: 12px; margin-bottom: 12px; }
  }
</style>
</head>
<body>
<div class="container" id="app">
  <h1>Business Eye Insights</h1>
  <p class="subtitle">Form Submissions</p>

  <div id="loginView" class="login-box">
    <h2>Admin Login</h2>
    <label for="user">Username</label>
    <input type="text" id="user" autocomplete="username" />
    <label for="pass">Password</label>
    <input type="password" id="pass" autocomplete="current-password" />
    <button onclick="login()">Sign In</button>
    <p id="loginError" class="login-error"></p>
  </div>

  <div id="adminView" style="display:none">
    <div class="logout-bar">
      <button onclick="logout()">Logout</button>
    </div>
    <div id="submissionsTable"></div>
  </div>
</div>

<script>
  let credentials = null;

  function login() {
    const user = document.getElementById("user").value.trim();
    const pass = document.getElementById("pass").value.trim();
    const err = document.getElementById("loginError");
    if (!user || !pass) { err.textContent = "Enter username and password."; return; }

    credentials = btoa(user + ":" + pass);
    err.textContent = "";
    fetchSubmissions();
  }

  function logout() {
    credentials = null;
    document.getElementById("loginView").style.display = "block";
    document.getElementById("adminView").style.display = "none";
    document.getElementById("user").value = "";
    document.getElementById("pass").value = "";
  }

  function fetchSubmissions() {
    const container = document.getElementById("submissionsTable");
    container.innerHTML = "<p class='empty'>Loading...</p>";

    fetch("/api/submissions", {
      headers: { "Authorization": "Basic " + credentials }
    })
    .then(r => {
      if (r.status === 401) {
        document.getElementById("loginError").textContent = "Invalid credentials.";
        credentials = null;
        throw new Error("Unauthorized");
      }
      return r.json();
    })
    .then(data => {
      if (data.success) {
        document.getElementById("loginView").style.display = "none";
        document.getElementById("adminView").style.display = "block";
        renderTable(data.submissions);
      } else {
        container.innerHTML = "<p class='empty'>Failed to load submissions.</p>";
      }
    })
    .catch(err => {
      if (err.message !== "Unauthorized") {
        container.innerHTML = "<p class='empty'>Network error.</p>";
      }
    });
  }

  function renderTable(submissions) {
    const container = document.getElementById("submissionsTable");
    if (!submissions || submissions.length === 0) {
      container.innerHTML = "<p class='empty'>No submissions yet.</p>";
      return;
    }

    const headers = ["#", "Name", "Email", "Phone", "Company", "Message", "Date"];
    const fields = ["id", "name", "email", "phone", "company", "message", "created_at"];

    let html = "<table><thead><tr>";
    headers.forEach(h => { html += "<th>" + h + "</th>"; });
    html += "</tr></thead><tbody>";

    submissions.forEach((s, i) => {
      html += "<tr>";
      fields.forEach(f => {
        const val = s[f] || "";
        html += "<td data-label='" + headers[fields.indexOf(f)] + "'>" + esc(val) + "</td>";
      });
      html += "</tr>";
    });

    html += "</tbody></table>";
    container.innerHTML = html;
  }

  function esc(s) {
    const d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }
</script>
</body>
</html>`;

export async function onRequest(context) {
  return new Response(html, {
    headers: { "Content-Type": "text/html" },
  });
}

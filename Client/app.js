const token = localStorage.getItem("token");

async function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const role = document.getElementById("role").value;

  document.getElementById("usernameError").textContent = "";
  document.getElementById("passwordError").textContent = "";

  if (!username) { document.getElementById("usernameError").textContent = "Email required"; return; }
  if (!password) { document.getElementById("passwordError").textContent = "Password required"; return; }

  const url = role === "admin"
    ? "http://localhost:5000/api/admin/login"
    : "http://localhost:5000/api/student/login";

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: username, password })
    });
    const data = await res.json();
    if (!res.ok) return document.getElementById("passwordError").textContent = data.message;

    localStorage.setItem("token", data.token);
    localStorage.setItem("role", role);

    if (role === "student") {
      localStorage.setItem("student", JSON.stringify({
        id: data.student.id,
        name: data.student.name,
        email: data.student.email,
        roll: data.student.roll_no
      }));
    }

    window.location.href = role === "admin" ? "admin.html" : "dashboard.html";
  } catch {
    document.getElementById("passwordError").textContent = "Server not responding";
  }
}
function logout() {
  localStorage.clear();
  window.location.href = "index.html";
}
async function addCourse() {
  const name = document.getElementById("courseName").value.trim();
  const description = document.getElementById("courseDesc").value.trim();
  const token = localStorage.getItem("token");

  if (!name) return alert("Course name required");

  try {
    const res = await fetch("http://localhost:5000/api/admin/courses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token
      },
      body: JSON.stringify({ name, description })
    });

    const data = await res.json();
    if (!res.ok) return alert(data.message || "Failed to add course");

    alert("Course added successfully");
    loadAdminCourses(); // reload courses in admin dashboard
  } catch {
    alert("Server not responding");
  }
}
async function deleteCourse(courseId) {
  const token = localStorage.getItem("token");
  if (!confirm("Are you sure you want to delete this course?")) return;

  try {
    const res = await fetch(`http://localhost:5000/api/admin/courses/${courseId}`, {
      method: "DELETE",
      headers: {
        Authorization: "Bearer " + token
      }
    });

    const data = await res.json();
    if (!res.ok) return alert(data.message || "Failed to delete course");

    alert("Course deleted successfully");
    loadAdminCourses(); // reload courses
  } catch {
    alert("Server not responding");
  }
}
async function loadAdminCourses() {
  const container = document.getElementById("adminCourses");
  if (!container) return;
  container.innerHTML = "<p>Loading courses...</p>";

  const token = localStorage.getItem("token");

  try {
    const res = await fetch("http://localhost:5000/api/courses", {
      headers: { Authorization: "Bearer " + token }
    });

    const courses = await res.json();
    if (!courses.length) return container.innerHTML = "<p>No courses available</p>";

    container.innerHTML = courses.map(c => `
      <div class="course">
        <h3>${c.name}</h3>
        <p>${c.description}</p>
        <button onclick="deleteCourse(${c.id})">Delete</button>
      </div>
    `).join("");
  } catch {
    container.innerHTML = "<p>Failed to load courses</p>";
  }
}

function showCertificate(courseName) {
  const student = JSON.parse(localStorage.getItem("student"));
  if (!student) return;

  document.getElementById("certStudentName").textContent = student.name;
  document.getElementById("certCourseName").textContent = courseName;
  document.getElementById("certificateModal").style.display = "flex";
}

function closeCertificate() {
  document.getElementById("certificateModal").style.display = "none";
}

async function loadCourses() {
  const container = document.getElementById("courses");
  if (!container) return;
  container.innerHTML = "<p>Loading courses...</p>";

  try {
    const res = await fetch("http://localhost:5000/api/student/courses", {
      headers: { Authorization: "Bearer " + token }
    });
    if (!res.ok) throw new Error();

    const courses = await res.json();
    if (!courses.length) return container.innerHTML = "<p>No courses available.</p>";

    container.innerHTML = courses.map(c => `
      <div class="course">
        <h3>${c.name}</h3>
        <p>Progress: <span id="progress-${c.id}">${c.progress}</span>%</p>
        <button onclick="handleCourseAction(${c.id}, ${c.progress}, 'pdfs/congenital.pdf', '${c.name}')">
          ${c.progress === 100 ? "View Certificate" : "Complete Course"}
        </button>
      </div>
    `).join("");
  } catch {
    container.innerHTML = "<p>Failed to load courses.</p>";
  }
}

function handleCourseAction(courseId, progress, pdfPath, courseName) {
  if (progress === 100) return showCertificate(courseName);
  window.open(pdfPath, "_blank");
  completeLesson(courseId);
}

async function completeLesson(courseId) {
  try {
    await fetch("http://localhost:5000/api/student/complete-lesson", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify({ courseId })
    });
    loadCourses(); 
  } catch {
    alert("Could not complete course");
  }
}

async function loadStudentsFromDB() {
  const table = document.getElementById("studentTable");
  if (!table) return;
  table.innerHTML = "<tr><td colspan='5'>Loading...</td></tr>";

  try {
    const res = await fetch("http://localhost:5000/api/admin/students", {
      headers: { Authorization: "Bearer " + token }
    });
    if (!res.ok) throw new Error();

    const students = await res.json();
    if (!students.length) return table.innerHTML = "<tr><td colspan='5'>No students registered</td></tr>";

    table.innerHTML = students.map(s => `
      <tr>
        <td>${s.id}</td>
        <td>${s.full_name || s.name}</td>
        <td>${s.roll_no || s.roll}</td>
        <td>${s.email}</td>
        <td>${new Date(s.created_at || s.registeredAt).toLocaleString()}</td>
      </tr>
    `).join("");
  } catch {
    table.innerHTML = "<tr><td colspan='5'>Failed to load students</td></tr>";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("courses")) loadCourses();
  if (document.getElementById("studentTable")) loadStudentsFromDB();
});

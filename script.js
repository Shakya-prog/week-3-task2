const apiURL = "https://jsonplaceholder.typicode.com/users";
let users = [];
let currentPage = 1;
const itemsPerPage = 5;

const tableBody = document.querySelector("#userTable tbody");
const companyFilter = document.getElementById("companyFilter");
const searchInput = document.getElementById("search");
const createBtn = document.getElementById("createBtn");
const createModal = document.getElementById("createModal");
const cancelModal = document.getElementById("cancelModal");
const saveUser = document.getElementById("saveUser");
const editModal = document.getElementById("editModal");
const cancelEdit = document.getElementById("cancelEdit");
const updateUser = document.getElementById("updateUser");
const loader = document.getElementById("loader");
let currentEditId = null;

/* === Loader === */
function showLoader() { loader.classList.remove("hidden"); }
function hideLoader() { setTimeout(() => loader.classList.add("hidden"), 300); }

/* === Toast === */
function showToast(message, type = "info") {
  const toastContainer = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.classList.add("toast", type);
  toast.textContent = message;
  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

/* === Fetch Data === */
showLoader();
axios.get(apiURL)
  .then(res => {
    users = res.data;
    populateCompanyFilter(users);
    renderTable(users);
  })
  .catch(() => showToast("❌ Failed to fetch users!", "error"))
  .finally(hideLoader);

/* === Render Table === */
function renderTable(data) {
  tableBody.innerHTML = "";
  const start = (currentPage - 1) * itemsPerPage;
  const paginatedUsers = data.slice(start, start + itemsPerPage);

  paginatedUsers.forEach(user => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${user.id}</td>
      <td>${user.name}</td>
      <td>${user.username}</td>
      <td>${user.email}</td>
      <td>${user.company.name}</td>
      <td>
        <button class="edit-btn" onclick="openEditModal(${user.id})">✏️ Edit</button>
        <button class="delete-btn" onclick="deleteUser(${user.id})">🗑️ Delete</button>
      </td>
    `;
    tableBody.appendChild(row);
  });
  renderPagination(data.length);
}

/* === Pagination === */
function renderPagination(total) {
  const totalPages = Math.ceil(total / itemsPerPage);
  const pagination = document.getElementById("pagination");
  pagination.innerHTML = "";
  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement("button");
    btn.textContent = i;
    btn.classList.toggle("active", i === currentPage);
    btn.addEventListener("click", () => {
      currentPage = i;
      renderTable(users);
    });
    pagination.appendChild(btn);
  }
}

/* === Search & Filter === */
searchInput.addEventListener("input", () => {
  const query = searchInput.value.toLowerCase();
  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(query) ||
    u.email.toLowerCase().includes(query)
  );
  renderTable(filtered);
});

function populateCompanyFilter(users) {
  const companies = [...new Set(users.map(u => u.company.name))];
  companies.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c; opt.textContent = c;
    companyFilter.appendChild(opt);
  });
}

companyFilter.addEventListener("change", () => {
  const selected = companyFilter.value;
  const filtered = selected ? users.filter(u => u.company.name === selected) : users;
  renderTable(filtered);
});

/* === Sorting === */
document.getElementById("sortName").addEventListener("click", () => {
  users.sort((a, b) => a.name.localeCompare(b.name));
  renderTable(users);
});

document.getElementById("sortId").addEventListener("click", () => {
  users.sort((a, b) => a.id - b.id);
  renderTable(users);
});

/* === Dark Mode === */
document.getElementById("darkMode").addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

/* === CRUD Functions === */
function deleteUser(id) {
  if (!confirm("Are you sure you want to delete this user?")) return;
  showLoader();
  axios.delete(`${apiURL}/${id}`)
    .then(() => {
      users = users.filter(u => u.id !== id);
      renderTable(users);
      showToast("🗑️ User deleted successfully!", "success");
    })
    .catch(() => showToast("❌ Failed to delete user!", "error"))
    .finally(hideLoader);
}

/* === Create Modal === */
createBtn.addEventListener("click", () => createModal.classList.remove("hidden"));
cancelModal.addEventListener("click", () => createModal.classList.add("hidden"));
createModal.addEventListener("click", e => { if (e.target === createModal) createModal.classList.add("hidden"); });

saveUser.addEventListener("click", () => {
  const name = document.getElementById("newName").value.trim();
  const email = document.getElementById("newEmail").value.trim();
  const username = document.getElementById("newUsername").value.trim();
  const company = document.getElementById("newCompany").value.trim();
  if (!name || !email || !username || !company) return showToast("⚠️ Please fill all fields!", "error");

  showLoader();
  axios.post(apiURL, { name, email, username, company: { name: company } })
    .then(res => {
      users.unshift(res.data);
      renderTable(users);
      createModal.classList.add("hidden");
      document.querySelectorAll('#createModal input').forEach(i => i.value = "");
      showToast("✅ User created successfully!", "success");
    })
    .catch(() => showToast("❌ Failed to create user!", "error"))
    .finally(hideLoader);
});

/* === Edit Modal === */
function openEditModal(id) {
  const user = users.find(u => u.id === id);
  if (!user) return;
  currentEditId = id;
  document.getElementById("editName").value = user.name;
  document.getElementById("editEmail").value = user.email;
  document.getElementById("editUsername").value = user.username;
  document.getElementById("editCompany").value = user.company.name;
  editModal.classList.remove("hidden");
}

cancelEdit.addEventListener("click", () => editModal.classList.add("hidden"));
editModal.addEventListener("click", e => { if (e.target === editModal) editModal.classList.add("hidden"); });

updateUser.addEventListener("click", () => {
  const updatedUser = {
    name: document.getElementById("editName").value.trim(),
    email: document.getElementById("editEmail").value.trim(),
    username: document.getElementById("editUsername").value.trim(),
    company: { name: document.getElementById("editCompany").value.trim() }
  };
  showLoader();
  axios.put(`${apiURL}/${currentEditId}`, updatedUser)
    .then(res => {
      const index = users.findIndex(u => u.id === currentEditId);
      if (index !== -1) users[index] = { ...users[index], ...res.data };
      renderTable(users);
      editModal.classList.add("hidden");
      showToast("✏️ User updated successfully!", "success");
    })
    .catch(() => showToast("❌ Failed to update user!", "error"))
    .finally(hideLoader);
});

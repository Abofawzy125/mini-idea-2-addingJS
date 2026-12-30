// --- Dom
// input
var fullNameInput = document.getElementById("fullName");
var phoneNumberInput = document.getElementById("phoneNumber");
var emailAddressInput = document.getElementById("emailAddress");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var isFavoriteInput = document.getElementById("isFavorite");
var isEmergencyInput = document.getElementById("isEmergency");
var photoInput = document.getElementById("photoInput");
// error
var fullNameError = document.getElementById("fullNameError");
var phoneNumberError = document.getElementById("phoneNumberError");
var emailAddressError = document.getElementById("emailAddressError");

var saveContactBtn = document.getElementById("saveContactBtn");
var updateContactBtn = document.getElementById("updateContactBtn");
var modalTitle = document.getElementById("addContactModalLabel");

var searchInput = document.getElementById("searchInput");
var rowData = document.getElementById("rowData");
var favoritesList = document.getElementById("favoritesList");
var emergencyList = document.getElementById("emergencyList");

var totalContactsEl = document.getElementById("totalContacts");
var favoritesCountEl = document.getElementById("favoritesCount");
var emergencyCountEl = document.getElementById("emergencyCount");
var contactsCountEl = document.getElementById("contactsCount");

// --- localStorage
var contactsList = [];
var currentUpdateIndex = -1;
var isEditMode = false;
var avatarColors = [
  "bg-primary",
  "bg-danger",
  "bg-success",
  "bg-warning",
  "bg-info",
  "bg-secondary",
];

if (localStorage.getItem("contacts") !== null) {
  contactsList = JSON.parse(localStorage.getItem("contacts"));
}

function saveToLocalStorage() {
  localStorage.setItem("contacts", JSON.stringify(contactsList));
}

// --- regex
var nameRegex = /^[a-zA-Z\u0600-\u06FF\s]{2,50}$/;
var phoneRegex = /^01[0125][0-9]{8}$/;
var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function hideErrors() {
  fullNameError.classList.add("d-none");
  phoneNumberError.classList.add("d-none");
  emailAddressError.classList.add("d-none");
}

function validateInputs() {
  var isValid = true;
  hideErrors();

  if (!nameRegex.test(fullNameInput.value.trim())) {
    fullNameError.classList.remove("d-none");
    isValid = false;
  }

  if (!phoneRegex.test(phoneNumberInput.value.trim())) {
    phoneNumberError.classList.remove("d-none");
    isValid = false;
  }

  if (
    emailAddressInput.value.trim() !== "" &&
    !emailRegex.test(emailAddressInput.value.trim())
  ) {
    emailAddressError.classList.remove("d-none");
    isValid = false;
  }

  return isValid;
}

// --- functions
function getInitials(name) {
  var parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function clearForm() {
  fullNameInput.value = "";
  phoneNumberInput.value = "";
  emailAddressInput.value = "";
  addressInput.value = "";
  groupInput.value = "";
  notesInput.value = "";
  isFavoriteInput.checked = false;
  isEmergencyInput.checked = false;
  photoInput.value = "";
  hideErrors();
}

function closeModal() {
  var closeBtn = document.querySelector("#addContactModal .btn-close");
  if (closeBtn) {
    closeBtn.click();
  }
}

// display
var emptyStateHtml = `
  <div class="col-12 text-center py-5">
    <div
      class="d-inline-flex align-items-center justify-content-center rounded-4 mb-3"
      style="width: 72px; height: 72px; background-color: #f3f4f6; color: #9ca3af; font-size: 28px;"
    >
      <i class="fas fa-address-book"></i>
    </div>
    <h5 class="fw-semibold text-secondary mb-1">No contacts found</h5>
    <p class="small text-muted mb-0">Click "Add Contact" to get started</p>
  </div>
`;
function buildCardHtml(c, index) {
  var colorClass = avatarColors[index % avatarColors.length];
  var avatarBadgeClasses = "";
  if (c.isFavorite) {
    avatarBadgeClasses += " favorite";
  }
  if (c.isEmergency) {
    avatarBadgeClasses += " emergency";
  }

  var avatarContent = "";
  if (c.image !== "") {
    avatarContent = `<img src="${c.image}" alt="${c.name}" class="rounded-3" />`;
  } else {
    avatarContent = getInitials(c.name);
  }

  var emailHtml = "";
  if (c.email !== "") {
    emailHtml = `
      <div class="contact-detail email">
        <i class="fas fa-envelope"></i>
        <span>${c.email}</span>
      </div>`;
  }

  var addressHtml = "";
  if (c.address !== "") {
    addressHtml = `
      <div class="contact-detail address">
        <i class="fas fa-map-marker-alt"></i>
        <span>${c.address}</span>
      </div>`;
  }

  var emergencyTagHtml = "";
  if (c.isEmergency) {
    emergencyTagHtml = `<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>`;
  }

  var favActiveClass = "";
  var favIconClass = "far fa-star";
  if (c.isFavorite) {
    favActiveClass = " active";
    favIconClass = "fas fa-star";
  }

  var emerActiveClass = "";
  var emerIconClass = "far fa-heart";
  if (c.isEmergency) {
    emerActiveClass = " active";
    emerIconClass = "fas fa-heart";
  }

  var groupLabel = c.group.charAt(0).toUpperCase() + c.group.slice(1);

  return `
    <div class="col-md-6">
      <div class="contact-card">
        <div class="contact-header">
          <div class="contact-avatar ${colorClass}${avatarBadgeClasses}">
            ${avatarContent}
          </div>
          <div class="contact-info">
            <h4>${c.name}</h4>
          </div>
        </div>
        <div class="contact-details">
          <div class="contact-detail phone">
            <i class="fas fa-phone"></i>
            <span>${c.phone}</span>
          </div>
          ${emailHtml}
          ${addressHtml}
        </div>
        <div class="contact-tags">
          <span class="tag ${c.group}">${groupLabel}</span>
          ${emergencyTagHtml}
        </div>
        <div class="contact-actions">
          <a href="tel:${c.phone}" class="contact-action call text-decoration-none" title="Call">
            <i class="fas fa-phone"></i>
          </a>
          <a href="mailto:${c.email}" class="contact-action email text-decoration-none" title="Email">
            <i class="fas fa-envelope"></i>
          </a>
          <button
            class="contact-action favorite${favActiveClass}"
            title="Favorite"
            onclick="toggleFavorite(${index})"
          >
            <i class="${favIconClass}"></i>
          </button>
          <button
            class="contact-action emergency${emerActiveClass}"
            title="Emergency"
            onclick="toggleEmergency(${index})"
          >
            <i class="${emerIconClass}"></i>
          </button>
          <button class="contact-action" title="Edit" onclick="setFormForUpdate(${index})">
            <i class="fas fa-edit"></i>
          </button>
          <button class="contact-action delete" title="Delete" onclick="deleteContact(${index})">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
    </div>
  `;
}

function displayAllContacts() {
  var contactsHtml = "";

  if (contactsList.length === 0) {
    rowData.innerHTML = emptyStateHtml;
    updateSidebarAndStats();
    return;
  }

  for (var i = 0; i < contactsList.length; i++) {
    contactsHtml += buildCardHtml(contactsList[i], i);
  }

  rowData.innerHTML = contactsHtml;
  updateSidebarAndStats();
}

function updateSidebarAndStats() {
  var favHtml = "";
  var emerHtml = "";
  var favCount = 0;
  var emerCount = 0;

  for (var i = 0; i < contactsList.length; i++) {
    var c = contactsList[i];
    var avatarHtml = "";
    if (c.image !== "") {
      avatarHtml = `<img src="${c.image}" alt="${c.name}" />`;
    } else {
      avatarHtml = getInitials(c.name);
    }

    if (c.isFavorite) {
      favCount++;
      favHtml += `
        <div class="sidebar-contact-card">
          <div class="sidebar-contact-avatar" style="background: #3b82f6">
            ${avatarHtml}
          </div>
          <div class="sidebar-contact-info">
            <h5>${c.name}</h5>
            <p>${c.phone}</p>
          </div>
          <a href="tel:${c.phone}" class="sidebar-call-btn favorites-call text-decoration-none">
            <i class="fas fa-phone"></i>
          </a>
        </div>
      `;
    }

    if (c.isEmergency) {
      emerCount++;
      emerHtml += `
        <div class="sidebar-contact-card">
          <div class="sidebar-contact-avatar" style="background: #ef4444">
            ${avatarHtml}
          </div>
          <div class="sidebar-contact-info">
            <h5>${c.name}</h5>
            <p>${c.phone}</p>
          </div>
          <a href="tel:${c.phone}" class="sidebar-call-btn emergency-call text-decoration-none">
            <i class="fas fa-phone"></i>
          </a>
        </div>
      `;
    }
  }

  if (favHtml === "") {
    favoritesList.innerHTML =
      '<p class="empty-state">No favorite contacts yet</p>';
  } else {
    favoritesList.innerHTML = favHtml;
  }

  if (emerHtml === "") {
    emergencyList.innerHTML =
      '<p class="empty-state">No emergency contacts yet</p>';
  } else {
    emergencyList.innerHTML = emerHtml;
  }

  totalContactsEl.innerText = contactsList.length;
  contactsCountEl.innerText = contactsList.length;
  favoritesCountEl.innerText = favCount;
  emergencyCountEl.innerText = emerCount;
}

// CRUDS
function openAddModal() {
  if (isEditMode) {
    isEditMode = false;
    return;
  }
  clearForm();
  modalTitle.innerText = "Add New Contact";
  saveContactBtn.classList.remove("d-none");
  updateContactBtn.classList.add("d-none");
}

function addContact() {
  if (!validateInputs()) {
    return;
  }

  var selectedImage = "";
  if (photoInput.files.length > 0) {
    selectedImage = "images/" + photoInput.files[0].name;
  }

  var newContact = {
    name: fullNameInput.value.trim(),
    phone: phoneNumberInput.value.trim(),
    email: emailAddressInput.value.trim(),
    address: addressInput.value.trim(),
    group: groupInput.value || "other",
    notes: notesInput.value.trim(),
    isFavorite: isFavoriteInput.checked,
    isEmergency: isEmergencyInput.checked,
    image: selectedImage,
  };

  contactsList.push(newContact);
  saveToLocalStorage();
  displayAllContacts();
  closeModal();
  clearForm();

  Swal.fire({
    icon: "success",
    title: "Added!",
    text: "Contact has been added successfully.",
    timer: 1500,
    showConfirmButton: false,
  });
}

function setFormForUpdate(index) {
  currentUpdateIndex = index;
  var c = contactsList[index];

  fullNameInput.value = c.name;
  phoneNumberInput.value = c.phone;
  emailAddressInput.value = c.email;
  addressInput.value = c.address;
  groupInput.value = c.group;
  notesInput.value = c.notes;
  isFavoriteInput.checked = c.isFavorite;
  isEmergencyInput.checked = c.isEmergency;
  hideErrors();

  modalTitle.innerText = "Update Contact";
  saveContactBtn.classList.add("d-none");
  updateContactBtn.classList.remove("d-none");
  isEditMode = true;
  document.getElementById("addContactBtn").click();
}

function updateContact() {
  if (!validateInputs()) {
    return;
  }

  var selectedImage = contactsList[currentUpdateIndex].image;
  if (photoInput.files.length > 0) {
    selectedImage = "images/" + photoInput.files[0].name;
  }

  contactsList[currentUpdateIndex] = {
    name: fullNameInput.value.trim(),
    phone: phoneNumberInput.value.trim(),
    email: emailAddressInput.value.trim(),
    address: addressInput.value.trim(),
    group: groupInput.value || "other",
    notes: notesInput.value.trim(),
    isFavorite: isFavoriteInput.checked,
    isEmergency: isEmergencyInput.checked,
    image: selectedImage,
  };

  saveToLocalStorage();
  displayAllContacts();
  closeModal();
  clearForm();

  Swal.fire({
    icon: "success",
    title: "Updated!",
    text: "Contact has been updated successfully.",
    timer: 1500,
    showConfirmButton: false,
  });
}

function deleteContact(index) {
  Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#ef4444",
    cancelButtonColor: "#6366f1",
    confirmButtonText: "Yes, delete it!",
  }).then(function (result) {
    if (result.isConfirmed) {
      contactsList.splice(index, 1);
      saveToLocalStorage();
      displayAllContacts();
      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "Contact has been deleted.",
        timer: 1500,
        showConfirmButton: false,
      });
    }
  });
}

function toggleFavorite(index) {
  contactsList[index].isFavorite = !contactsList[index].isFavorite;
  saveToLocalStorage();
  displayAllContacts();
}

function toggleEmergency(index) {
  contactsList[index].isEmergency = !contactsList[index].isEmergency;
  saveToLocalStorage();
  displayAllContacts();
}

function searchContacts() {
  var term = searchInput.value.trim().toUpperCase();
  var contactsHtml = "";

  for (var i = 0; i < contactsList.length; i++) {
    var c = contactsList[i];
    if (
      c.name.toUpperCase().includes(term) ||
      c.phone.toUpperCase().includes(term) ||
      c.email.toUpperCase().includes(term)
    ) {
      contactsHtml += buildCardHtml(c, i);
    }
  }

  if (contactsHtml === "") {
    rowData.innerHTML = emptyStateHtml;
  } else {
    rowData.innerHTML = contactsHtml;
  }
}

// --- first
displayAllContacts();

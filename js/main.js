var fullNameInput = document.getElementById("fullName");
var phoneInput = document.getElementById("phoneNumber");
var emailInput = document.getElementById("emailAddress");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var favoriteInput = document.getElementById("isFavorite");
var emergencyInput = document.getElementById("isEmergency");
var searchInput = document.getElementById("searchInput");

var rowData = document.getElementById("rowData");
var saveBtn = document.getElementById("saveContactBtn");
var updateBtn = document.getElementById("updateContactBtn");

var nameRegex = /^[a-zA-Z\u0600-\u06FF ]{3,30}$/;
var phoneRegex = /^01[0125][0-9]{8}$/;
var emailRegex = /^$|^[^ @]+@[^ @]+\.[^ @]+$/;

var contactList = [];
var updatedIndex;

if (localStorage.getItem("contacts") != null) {
    contactList = JSON.parse(localStorage.getItem("contacts"));
}

searchContacts();
displaySidebar();

saveBtn.onclick = addContact;
updateBtn.onclick = updateContact;
searchInput.oninput = searchContacts;
document.getElementById("addContactBtn").onclick = clearForm;

function getContact() {
    var contact = {
        name: fullNameInput.value,
        phone: phoneInput.value,
        email: emailInput.value,
        address: addressInput.value,
        group: groupInput.value,
        notes: notesInput.value,
        isFavorite: favoriteInput.checked,
        isEmergency: emergencyInput.checked,
    };
    return contact;
}

function addContact() {
    if (formIsValid()) {
        contactList.push(getContact());
        saveContacts();
        closeModal();
        showSuccess("Your contact has been added");
        clearForm();
    }
}

function editContact(index) {
    clearForm();
    updatedIndex = index;

    fullNameInput.value = contactList[index].name;
    phoneInput.value = contactList[index].phone;
    emailInput.value = contactList[index].email;
    addressInput.value = contactList[index].address;
    groupInput.value = contactList[index].group;
    notesInput.value = contactList[index].notes;
    favoriteInput.checked = contactList[index].isFavorite;
    emergencyInput.checked = contactList[index].isEmergency;

    saveBtn.classList.add("d-none");
    updateBtn.classList.remove("d-none");
}


function updateContact() {
    if (formIsValid()) {
        contactList[updatedIndex] = getContact();
        saveContacts();
        closeModal();
        showSuccess("Your contact has been updated");
        clearForm();
    }
}
function deleteContact(index) {
    Swal.fire({
        title: "Are you sure?",
        text: "You want to delete this contact?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Delete",
    }).then(function (result) {
        if (result.isConfirmed) {
            contactList.splice(index, 1);
            saveContacts();
            showSuccess("Your contact has been deleted");
        }
    }
    );
}

function toggleFavorite(index) {
    contactList[index].isFavorite = !contactList[index].isFavorite;
    saveContacts();
}

function toggleEmergency(index) {
    contactList[index].isEmergency = !contactList[index].isEmergency;
    saveContacts();
}

function saveContacts() {
    localStorage.setItem("contacts", JSON.stringify(contactList));
    searchContacts();
    displaySidebar();
}

function searchContacts() {
    var keyword = searchInput.value.toUpperCase();
    rowData.innerHTML = "";

    for (var i = 0; i < contactList.length; i++) {
        if (
            contactList[i].name.toUpperCase().includes(keyword) ||
            contactList[i].phone.includes(keyword) ||
            contactList[i].email.toUpperCase().includes(keyword)
        ) {
            displayContact(i);
        }
    }

    if (rowData.innerHTML == "") {
        rowData.innerHTML = `<p class="alert alert-danger text-center">No contacts found</p>`;
    }
}

function getLetters(name) {
    var words = name.trim().split(" ");
    var letters = words[0].charAt(0);
    if (words.length > 1) {
        letters += words[words.length - 1].charAt(0);
    }
    return letters.toUpperCase();
}

function displayContact(index) {
    var contact = contactList[index];
    var avatarClass = "bg-primary";
    var favoriteClass = "";
    var favoriteIcon = "far";
    var emergencyClass = "";
    var emergencyIcon = "far";
    var tags = "";

    if (contact.group != "") {
        tags += `<span class="tag ${contact.group}">${contact.group}</span>`;
    }
    if (contact.isFavorite) {
        avatarClass += " favorite";
        favoriteClass = "active";
        favoriteIcon = "fas";
    }
    if (contact.isEmergency) {
        avatarClass += " emergency";
        emergencyClass = "active";
        emergencyIcon = "fas";
        tags += `<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>`;
    }

    rowData.innerHTML += `
    <div class="col-md-6">
      <div class="contact-card">

        <div class="contact-header">
          <div class="contact-avatar ${avatarClass}">${getLetters(contact.name)}</div>
          <div class="contact-info"><h4>${contact.name}</h4></div>
        </div>

        <div class="contact-details">
          <div class="contact-detail phone"><i class="fas fa-phone"></i><span>${contact.phone}</span></div>
          <div class="contact-detail email"><i class="fas fa-envelope"></i><span>${contact.email}</span></div>
          <div class="contact-detail address"><i class="fas fa-map-marker-alt"></i><span>${contact.address}</span></div>
        </div>

        <div class="contact-tags">${tags}</div>

        <div class="contact-actions">
          <a href="tel:${contact.phone}" class="contact-action call" title="Call"><i class="fas fa-phone"></i></a>
          <a href="mailto:${contact.email}" class="contact-action email" title="Email"><i class="fas fa-envelope"></i></a>

          <button onclick="toggleFavorite(${index})" class="contact-action favorite ${favoriteClass}" title="Favorite"><i class="${favoriteIcon} fa-star"></i></button>
          <button onclick="toggleEmergency(${index})" class="contact-action emergency ${emergencyClass}" title="Emergency"><i class="${emergencyIcon} fa-heart"></i></button>
          <button onclick="editContact(${index})" class="contact-action" title="Edit" data-bs-toggle="modal" data-bs-target="#addContactModal"><i class="fas fa-edit"></i></button>
          <button onclick="deleteContact(${index})" class="contact-action delete" title="Delete"><i class="fas fa-trash"></i></button>
        </div>
      </div>
    </div>`;
}




function sidebarCard(contact, callClass) {
    return `
    <div class="sidebar-contact-card mb-2">
      <div class="sidebar-contact-avatar bg-primary">${getLetters(contact.name)}</div>
      <div class="sidebar-contact-info"><h5>${contact.name}</h5><p>${contact.phone}</p></div>
      <a href="tel:${contact.phone}" class="sidebar-call-btn ${callClass}"><i class="fas fa-phone"></i></a>
    </div>`;
}

function displaySidebar() {
    var favorites = "";
    var emergencies = "";
    var favoritesNumber = 0;
    var emergencyNumber = 0;

    for (var i = 0; i < contactList.length; i++) {
        if (contactList[i].isFavorite) {
            favorites += sidebarCard(contactList[i], "favorites-call");
            favoritesNumber++;
        }
        if (contactList[i].isEmergency) {
            emergencies += sidebarCard(contactList[i], "emergency-call");
            emergencyNumber++;
        }
    }

    document.getElementById("favoritesList").innerHTML = favorites;
    document.getElementById("emergencyList").innerHTML = emergencies;
    document.getElementById("totalContacts").innerHTML = contactList.length;
    document.getElementById("contactsCount").innerHTML = contactList.length;
    document.getElementById("favoritesCount").innerHTML = favoritesNumber;
    document.getElementById("emergencyCount").innerHTML = emergencyNumber;
}

function validate(regex, element) {
    if (regex.test(element.value)) {
        element.classList.add("is-valid");
        element.classList.remove("is-invalid");
        return true;
    } else {
        element.classList.add("is-invalid");
        element.classList.remove("is-valid");
        return false;
    }
}

function formIsValid() {
    var isValid =
        validate(nameRegex, fullNameInput) &&
        validate(phoneRegex, phoneInput) &&
        validate(emailRegex, emailInput);

    if (!isValid) {
        Swal.fire({
            icon: "error",
            title: "Oops...",
            text: "Please enter a valid name, phone and email",
        });
    }
    return isValid;
}

function clearForm() {
    fullNameInput.value = "";
    phoneInput.value = "";
    emailInput.value = "";
    addressInput.value = "";
    groupInput.value = "";
    notesInput.value = "";
    favoriteInput.checked = false;
    emergencyInput.checked = false;

    fullNameInput.classList.remove("is-valid", "is-invalid");
    phoneInput.classList.remove("is-valid", "is-invalid");
    emailInput.classList.remove("is-valid", "is-invalid");

    saveBtn.classList.remove("d-none");
    updateBtn.classList.add("d-none");
}

function closeModal() {
    bootstrap.Modal.getInstance(document.getElementById("addContactModal")).hide();
}

function showSuccess(message) {
    Swal.fire({
        position: "center",
        icon: "success",
        title: message,
        showConfirmButton: false,
        timer: 1500,
    });
}
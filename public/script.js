
const studentForm = document.getElementById("studentForm");
const studentList = document.getElementById("studentList");
const message = document.getElementById("message");

const studentId = document.getElementById("studentId");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const ageInput = document.getElementById("age");

const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");

const API_URL = "/api/students";

// GET STUDENTS FROM BACKEND
async function loadStudents() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Could not load students");
        }

        const students = await response.json();

        studentList.innerHTML = "";

        if (students.length === 0) {
            studentList.textContent = "No students found.";
            return;
        }

        students.forEach((student) => {
            const div = document.createElement("div");
            div.className = "student";

            const info = document.createElement("div");

            const title = document.createElement("strong");
            title.textContent = student.name;

            const email = document.createElement("p");
            email.textContent = student.email;

            const age = document.createElement("p");
            age.textContent = `Age: ${student.age}`;

            info.append(title, email, age);

            const actions = document.createElement("div");
            actions.className = "actions";

            const editBtn = document.createElement("button");
            editBtn.textContent = "Edit";
            editBtn.addEventListener("click", () => {
                editStudent(student);
            });

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";
            deleteBtn.className = "delete-btn";
            deleteBtn.addEventListener("click", () => {
                deleteStudent(student.id);
            });

            actions.append(editBtn, deleteBtn);
            div.append(info, actions);

            studentList.appendChild(div);
        });

    } catch (error) {
        message.textContent = error.message;
    }
}

// ADD OR UPDATE STUDENT
studentForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const id = studentId.value;

    const studentData = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        age: ageInput.value
    };

    try {
        const response = await fetch(
            id ? `${API_URL}/${id}` : API_URL,
            {
                method: id ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(studentData)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        message.textContent = result.message;

        resetForm();
        loadStudents();

    } catch (error) {
        message.textContent = error.message;
    }
});

// EDIT STUDENT
function editStudent(student) {
    studentId.value = student.id;
    nameInput.value = student.name;
    emailInput.value = student.email;
    ageInput.value = student.age;

    submitBtn.textContent = "Update Student";
    cancelBtn.hidden = false;
}

// DELETE STUDENT
async function deleteStudent(id) {
    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        message.textContent = result.message;
        loadStudents();

    } catch (error) {
        message.textContent = error.message;
    }
}

// RESET FORM
function resetForm() {
    studentForm.reset();
    studentId.value = "";
    submitBtn.textContent = "Add Student";
    cancelBtn.hidden = true;
}

cancelBtn.addEventListener("click", resetForm);

// LOAD STUDENTS WHEN PAGE OPENS
loadStudents();

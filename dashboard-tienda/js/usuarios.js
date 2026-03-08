// Variables globales
let tableUser = document.querySelector("#tabla-usuarios");
let searchInput = document.querySelector("input[type='search']");
let nameUserDisplay = document.querySelector("#userDropdown span");

// Función para poner el nombre
let getUser = () => {
    let user = JSON.parse(localStorage.getItem("userLogin"));
    if (user && nameUserDisplay) {
        nameUserDisplay.textContent = user.usuario;
    }
};

document.addEventListener("DOMContentLoaded", () => {
    getUsers();
    getUser();
});

async function getUsers() {
    try {
        let url = "http://localhost:3000/api/usuarios";
        let respuesta = await fetch(url, {
            method: "GET",
            headers: { "Content-Type": "application/json" }
        });

        if (respuesta.status === 204) {
            console.log("No hay usuarios disponibles.");
        } else {
            let data = await respuesta.json();
            localStorage.setItem("datosTablaUsuarios", JSON.stringify(data));
            renderTable(data);
        }
    } catch (error) {
        console.log(error);
    }
}

function renderTable(data) {
    if (!tableUser) return;
    tableUser.innerHTML = "";
    data.forEach((user, index) => {
        let row = tableUser.insertRow();
        row.insertCell(0).textContent = index + 1;
        row.insertCell(1).textContent = user.usuario;
        row.insertCell(2).textContent = user.rol;
        row.insertCell(3).textContent = user.created_at || "N/A";

        let actionsCell = row.insertCell(4);
        actionsCell.innerHTML = `
            <button onclick="editUser(${index})" type="button" class="btn btn-primary btn-sm">✍</button>
            <button onclick="deleteUser(${index})" type="button" class="btn btn-danger btn-sm">💀</button>
        `;
    });
}

window.editUser = (pos) => {
    let users = JSON.parse(localStorage.getItem("datosTablaUsuarios"));
    if (users) {
        localStorage.setItem("usuarioEdit", JSON.stringify(users[pos]));
        location.href = "crear-usuario.html";
    }
};

window.deleteUser = (pos) => {
    let users = JSON.parse(localStorage.getItem("datosTablaUsuarios"));
    if (users) {
        let user = users[pos];
        if (confirm(`¿Está seguro de eliminar al usuario ${user.usuario}?`)) {
            sendDeleteUser(user.id);
        }
    }
};

async function sendDeleteUser(id) {
    let url = `http://localhost:3000/api/usuarios/${id}`;
    try {
        let respuesta = await fetch(url, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" }
        });
        if (respuesta.status === 406) {
            alert("Error al eliminar el usuario.");
        } else {
            let mensaje = await respuesta.json();
            alert(mensaje.message || "Usuario eliminado");
            location.reload();
        }
    } catch (error) {
        console.log(error);
    }
}

// Búsqueda
if (searchInput) {
    searchInput.addEventListener("keyup", () => {
        let text = searchInput.value.toLowerCase();
        let users = JSON.parse(localStorage.getItem("datosTablaUsuarios")) || [];
        let filtered = users.filter(u =>
            u.usuario.toLowerCase().includes(text) ||
            u.rol.toLowerCase().includes(text)
        );
        renderTable(filtered);
    });
}

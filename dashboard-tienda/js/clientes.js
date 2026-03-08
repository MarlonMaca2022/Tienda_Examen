// Variables globales
let tableCli = document.querySelector("#tabla-clientes");
let searchInput = document.querySelector("input[type='search']");
let nameUser = document.querySelector("#userDropdown span");
let btnLogout = document.querySelector("#logoutModal a.btn-primary");

// Función para poner el nombre (tomado de productos.js/local.js pattern)
let getUser = () => {
    let user = JSON.parse(localStorage.getItem("userLogin"));
    if (user && nameUser) {
        nameUser.textContent = user.usuario;
    }
};

document.addEventListener("DOMContentLoaded", () => {
    getClients();
    getUser();
});

async function getClients() {
    try {
        let url = "http://localhost:3000/api/clientes";
        let respuesta = await fetch(url, {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        });

        if (respuesta.status === 204) {
            console.log("No hay clientes disponibles.");
        } else {
            let data = await respuesta.json();
            localStorage.setItem("datosTablaClientes", JSON.stringify(data));
            renderTable(data);
        }
    } catch (error) {
        console.log(error);
    }
}

function renderTable(data) {
    if (!tableCli) return;
    tableCli.innerHTML = "";
    data.forEach((cliente, index) => {
        let row = tableCli.insertRow();
        row.insertCell(0).textContent = index + 1;
        row.insertCell(1).textContent = cliente.nombre;
        row.insertCell(2).textContent = cliente.apellido;
        row.insertCell(3).textContent = cliente.email;
        row.insertCell(4).textContent = cliente.celular;
        row.insertCell(5).textContent = cliente.direccion;

        let actionsCell = row.insertCell(6);
        actionsCell.innerHTML = `
            <button onclick="editClient(${index})" type="button" class="btn btn-primary btn-sm">✍</button>
            <button onclick="deleteClient(${index})" type="button" class="btn btn-danger btn-sm">💀</button>
        `;
    });
}

window.editClient = (pos) => {
    let clients = JSON.parse(localStorage.getItem("datosTablaClientes"));
    if (clients) {
        localStorage.setItem("clienteEdit", JSON.stringify(clients[pos]));
        location.href = "crear-cliente.html";
    }
};

window.deleteClient = (pos) => {
    let clients = JSON.parse(localStorage.getItem("datosTablaClientes"));
    if (clients) {
        let cliente = clients[pos];
        if (confirm(`¿Está seguro de eliminar al cliente ${cliente.nombre} ${cliente.apellido}?`)) {
            sendDeleteClient(cliente.id_cliente);
        }
    }
};

async function sendDeleteClient(id) {
    let url = `http://localhost:3000/api/clientes/${id}`;
    try {
        let respuesta = await fetch(url, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            }
        });
        if (respuesta.status === 406) {
            alert("Error al eliminar el cliente.");
        } else {
            let mensaje = await respuesta.json();
            alert(mensaje.message || "Cliente eliminado");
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
        let clients = JSON.parse(localStorage.getItem("datosTablaClientes")) || [];
        let filtered = clients.filter(c =>
            c.nombre.toLowerCase().includes(text) ||
            c.apellido.toLowerCase().includes(text) ||
            c.email.toLowerCase().includes(text)
        );
        renderTable(filtered);
    });
}

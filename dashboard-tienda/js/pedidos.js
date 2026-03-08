// Variables globales
let tablePedidos = document.querySelector("#tabla-pedidos");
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
    getOrders();
    getUser();
});

async function getOrders() {
    try {
        let url = "http://localhost:3000/api/pedidos";
        let respuesta = await fetch(url, {
            method: "GET",
            headers: { "Content-Type": "application/json" }
        });

        if (respuesta.status === 204) {
            console.log("No hay pedidos disponibles.");
            if (tablePedidos) tablePedidos.innerHTML = "<tr><td colspan='7' class='text-center'>No hay pedidos</td></tr>";
        } else {
            let data = await respuesta.json();
            localStorage.setItem("datosTablaPedidos", JSON.stringify(data));
            renderTable(data);
        }
    } catch (error) {
        console.log(error);
    }
}

function renderTable(data) {
    if (!tablePedidos) return;
    tablePedidos.innerHTML = "";
    data.forEach((pedido, index) => {
        let row = tablePedidos.insertRow();

        const orderId = pedido.id || pedido.id_pedido;
        row.insertCell(0).textContent = orderId;

        const nombre = pedido.nombre || "N/A";
        const apellido = pedido.apellido || "";
        row.insertCell(1).textContent = `${nombre} ${apellido}`.trim();

        row.insertCell(2).textContent = pedido.email || "N/A";
        row.insertCell(3).textContent = new Date(pedido.fecha).toLocaleDateString();

        const total = pedido.total || 0;
        row.insertCell(4).textContent = `$${parseFloat(total).toLocaleString()}`;

        let statusCell = row.insertCell(5);
        let estado = pedido.estado || 'pendiente';
        let badgeClass = 'badge-secondary';
        if (estado === 'completado') badgeClass = 'badge-success';
        else if (estado === 'pendiente') badgeClass = 'badge-warning';
        else if (estado === 'cancelado') badgeClass = 'badge-danger';

        statusCell.innerHTML = `<span class="badge ${badgeClass}">${estado}</span>`;

        let actionsCell = row.insertCell(6);
        actionsCell.innerHTML = `
            <div class="dropdown no-arrow">
                <button class="btn btn-secondary btn-sm dropdown-toggle" type="button" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                    <i class="fas fa-ellipsis-v"></i>
                </button>
                <div class="dropdown-menu dropdown-menu-right shadow animated--fade-in">
                    <a class="dropdown-item" href="#" onclick="updateStatus(${orderId}, 'pendiente')">Marcar Pendiente</a>
                    <a class="dropdown-item" href="#" onclick="updateStatus(${orderId}, 'completado')">Marcar Completado</a>
                    <a class="dropdown-item" href="#" onclick="updateStatus(${orderId}, 'cancelado')">Marcar Cancelado</a>
                    <div class="dropdown-divider"></div>
                    <a class="dropdown-item text-danger" href="#" onclick="deleteOrder(${orderId})">Eliminar</a>
                </div>
            </div>
        `;
    });
}

window.updateStatus = async (id, newStatus) => {
    let url = `http://localhost:3000/api/pedidos/${id}/estado`;
    try {
        let respuesta = await fetch(url, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ estado: newStatus })
        });
        if (respuesta.ok) {
            getOrders();
        } else {
            alert("Error al actualizar el estado");
        }
    } catch (error) {
        console.log(error);
    }
};

window.deleteOrder = async (id) => {
    if (confirm(`¿Está seguro de eliminar el pedido #${id}?`)) {
        let url = `http://localhost:3000/api/pedidos/${id}`;
        try {
            let respuesta = await fetch(url, { method: "DELETE" });
            if (respuesta.ok) {
                getOrders();
            } else {
                alert("Error al eliminar el pedido");
            }
        } catch (error) {
            console.log(error);
        }
    }
};

// Búsqueda
if (searchInput) {
    searchInput.addEventListener("keyup", () => {
        let text = searchInput.value.toLowerCase();
        let orders = JSON.parse(localStorage.getItem("datosTablaPedidos")) || [];
        let filtered = orders.filter(p =>
            p.nombre_cliente?.toLowerCase().includes(text) ||
            p.id.toString().includes(text)
        );
        renderTable(filtered);
    });
}

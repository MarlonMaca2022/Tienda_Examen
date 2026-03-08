const d = document;
let clientSelect = d.getElementById("id_cliente");
let tableCarrito = d.querySelector("#tabla-carrito tbody");
let descuentoInput = d.getElementById("descuento");
let aumentoInput = d.getElementById("aumento");
let totalDisplay = d.getElementById("total-pedido");
let form = d.getElementById("formulario-pedido");

let carrito = [];
let productosDisponibles = [];

d.addEventListener("DOMContentLoaded", () => {
    loadClients();
    loadProducts();
    getUser();
});

// Función para poner el nombre
let getUser = () => {
    let user = JSON.parse(localStorage.getItem("userLogin"));
    let nameUserDisplay = document.querySelector("#userDropdown span");
    if (user && nameUserDisplay) {
        nameUserDisplay.textContent = user.usuario;
    }
};

async function loadClients() {
    try {
        let res = await fetch("http://localhost:3000/api/clientes");
        let clientes = await res.json();
        clientes.forEach(c => {
            let opt = d.createElement("option");
            opt.value = c.id_cliente;
            opt.textContent = `${c.nombre} ${c.apellido}`;
            clientSelect.appendChild(opt);
        });
    } catch (e) { console.log(e); }
}

async function loadProducts() {
    try {
        let res = await fetch("http://localhost:3000/api/productos");
        productosDisponibles = await res.json();
        // Agregar un buscador o selector de productos al UI
        renderProductSelector();
    } catch (e) { console.log(e); }
}

function renderProductSelector() {
    // Insertamos un selector de productos antes de la tabla del carrito
    let container = d.querySelector(".form-outline.mb-4 h5").parentElement;
    let selectorHtml = `
        <div class="input-group mb-3">
            <select id="select-add-producto" class="form-control">
                <option selected>Agregar producto...</option>
                ${productosDisponibles.map(p => `<option value="${p.id}">${p.nombre} ($${p.precio})</option>`).join('')}
            </select>
            <button class="btn btn-outline-secondary" type="button" id="btn-add-carrito">Añadir</button>
        </div>
    `;
    d.querySelector("#tabla-carrito").insertAdjacentHTML('beforebegin', selectorHtml);

    d.getElementById("btn-add-carrito").addEventListener("click", () => {
        let id = d.getElementById("select-add-producto").value;
        if (id !== "Agregar producto...") {
            addToCarrito(parseInt(id));
        }
    });
}

function addToCarrito(id) {
    let pro = productosDisponibles.find(p => p.id === id);
    let mapping = carrito.find(item => item.id_producto === id);

    if (mapping) {
        mapping.cantidad++;
    } else {
        carrito.push({
            id_producto: pro.id,
            nombre: pro.nombre,
            precio: pro.precio,
            cantidad: 1
        });
    }
    renderCarrito();
}

function renderCarrito() {
    tableCarrito.innerHTML = "";
    let subtotalGral = 0;

    carrito.forEach((item, index) => {
        let row = tableCarrito.insertRow();
        let subtotal = item.precio * item.cantidad;
        subtotalGral += subtotal;

        row.innerHTML = `
            <td>${item.nombre}</td>
            <td>$${item.precio.toLocaleString()}</td>
            <td>
                <input type="number" value="${item.cantidad}" min="1" class="form-control form-control-sm w-50" onchange="updateQty(${index}, this.value)">
            </td>
            <td>$${subtotal.toLocaleString()}</td>
            <td><button class="btn btn-danger btn-sm" onclick="removeItem(${index})">X</button></td>
        `;
    });

    calculateTotal(subtotalGral);
}

window.updateQty = (index, val) => {
    carrito[index].cantidad = parseInt(val);
    renderCarrito();
};

window.removeItem = (index) => {
    carrito.splice(index, 1);
    renderCarrito();
};

function calculateTotal(subtotal) {
    let desc = parseFloat(descuentoInput.value) || 0;
    let aum = parseFloat(aumentoInput.value) || 0;
    let total = subtotal - desc + aum;
    totalDisplay.textContent = `$${total.toLocaleString()}`;
}

descuentoInput.addEventListener("input", renderCarrito);
aumentoInput.addEventListener("input", renderCarrito);

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (carrito.length === 0) {
        alert("El carrito está vacío");
        return;
    }

    let data = {
        id_cliente: parseInt(clientSelect.value),
        descuento: parseFloat(descuentoInput.value) || 0,
        aumento: parseFloat(aumentoInput.value) || 0,
        metodo_pago: d.getElementById("metodo_pago").value,
        productos: carrito.map(i => ({
            id_producto: i.id_producto,
            precio: i.precio,
            cantidad: i.cantidad
        }))
    };

    try {
        let res = await fetch("http://localhost:3000/api/pedidos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        if (res.ok) {
            alert("Pedido creado correctamente");
            location.href = "listado-pedidos.html";
        } else {
            alert("Error al crear el pedido");
        }
    } catch (e) { console.log(e); }
});

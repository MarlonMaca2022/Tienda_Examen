const d = document;
const itemsContainer = d.getElementById("carrito-items");
const subtotalTotal = d.getElementById("subtotal-resumen");
const totalTotal = d.getElementById("total-resumen");
const domicilioResumen = d.getElementById("domicilio-resumen");
const contadorCarrito = d.querySelector(".contar-pro");

// Domicilio fijo para el ejemplo si no hay lógica previa
const VALOR_DOMICILIO = 5000;

d.addEventListener("DOMContentLoaded", () => {
    loadCart();
    updateCartCounter();
});

function updateCartCounter() {
    const carrito = JSON.parse(localStorage.getItem("carrito_cliente")) || [];
    if (contadorCarrito) {
        contadorCarrito.textContent = carrito.length;
    }
}

function loadCart() {
    let carrito = JSON.parse(localStorage.getItem("carrito_cliente")) || [];

    // Agrupar por ID para manejar cantidades correctamente si el usuario solo hizo push
    // Pero el usuario pidió funciones de + y - y la "x", así que mejor normalizar el carrito
    const normalizedCart = normalizeCart(carrito);

    renderCart(normalizedCart);
}

function normalizeCart(carrito) {
    const res = [];
    carrito.forEach(item => {
        const existing = res.find(i => i.id === item.id);
        if (existing) {
            existing.cantidad += (item.cantidad || 1);
        } else {
            res.push({ ...item, cantidad: item.cantidad || 1 });
        }
    });
    // Guardar normalizado de vuelta
    localStorage.setItem("carrito_cliente", JSON.stringify(res));
    return res;
}

function renderCart(carrito) {
    if (!itemsContainer) return;
    itemsContainer.innerHTML = "";

    let subtotalGral = 0;

    if (carrito.length === 0) {
        itemsContainer.innerHTML = '<tr><td colspan="4" class="text-center">Tu carrito está vacío</td></tr>';
        updateTotals(0);
        return;
    }

    carrito.forEach((item, index) => {
        const row = d.createElement("tr");
        const subtotal = parseFloat(item.precio) * item.cantidad;
        subtotalGral += subtotal;

        row.innerHTML = `
            <td class="product-block">
                <a href="#" class="remove-from-cart-btn" onclick="removeItem(${index})"><i class="fa-solid fa-x"></i></a>
                <img src="${item.imagen}" alt="${item.nombre}">
                <a href="#" class="h6">${item.nombre}</a>
            </td>
            <td>
                <p class="lead color-black">$${parseFloat(item.precio).toLocaleString()}</p>
            </td>
            <td>
                <div class="quantity quantity-wrap">
                    <div class="decrement" onclick="changeQty(${index}, -1)"><i class="fa-solid fa-minus"></i></div>
                    <input type="text" value="${item.cantidad}" readonly class="number">
                    <div class="increment" onclick="changeQty(${index}, 1)"><i class="fa-solid fa-plus"></i></div>
                </div>
            </td>
            <td>
                <h6>$${subtotal.toLocaleString()}</h6>
            </td>
        `;
        itemsContainer.appendChild(row);
    });

    updateTotals(subtotalGral);
}

window.changeQty = (index, delta) => {
    let carrito = JSON.parse(localStorage.getItem("carrito_cliente")) || [];
    if (carrito[index]) {
        carrito[index].cantidad += delta;
        if (carrito[index].cantidad < 1) carrito[index].cantidad = 1;
        localStorage.setItem("carrito_cliente", JSON.stringify(carrito));
        renderCart(carrito);
        updateCartCounter();
    }
};

window.removeItem = (index) => {
    let carrito = JSON.parse(localStorage.getItem("carrito_cliente")) || [];
    carrito.splice(index, 1);
    localStorage.setItem("carrito_cliente", JSON.stringify(carrito));
    renderCart(carrito);
    updateCartCounter();
};

function updateTotals(subtotal) {
    if (subtotalTotal) subtotalTotal.textContent = `$${subtotal.toLocaleString()}`;

    // Si hay productos, cobramos domicilio
    const domicilio = subtotal > 0 ? VALOR_DOMICILIO : 0;
    if (domicilioResumen) domicilioResumen.textContent = `$${domicilio.toLocaleString()}`;

    const total = subtotal + domicilio;
    if (totalTotal) totalTotal.textContent = `$${total.toLocaleString()}`;
}

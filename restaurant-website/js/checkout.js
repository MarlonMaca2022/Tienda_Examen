const d = document;
const detalleCheckout = d.getElementById("detalle-productos-checkout");
const totalCheckout = d.getElementById("total-checkout");
const contadorCarrito = d.querySelector(".contar-pro");
const formCheckout = d.getElementById("form-checkout");

const VALOR_DOMICILIO = 5000;

d.addEventListener("DOMContentLoaded", () => {
    loadCheckoutSummary();
    updateCartCounter();
});

function updateCartCounter() {
    const carrito = JSON.parse(localStorage.getItem("carrito_cliente")) || [];
    if (contadorCarrito) {
        contadorCarrito.textContent = carrito.length;
    }
}

function loadCheckoutSummary() {
    const carrito = JSON.parse(localStorage.getItem("carrito_cliente")) || [];
    if (!detalleCheckout) return;

    if (carrito.length === 0) {
        detalleCheckout.innerHTML = "<p>No hay productos en tu pedido.</p>";
        totalCheckout.textContent = "$0.00";
        return;
    }

    detalleCheckout.innerHTML = "";
    let subtotalGral = 0;

    carrito.forEach(item => {
        const subtotal = parseFloat(item.precio) * item.cantidad;
        subtotalGral += subtotal;

        const div = d.createElement("div");
        div.className = "d-flex justify-content-between align-items-center mb-16";
        div.innerHTML = `
            <p class="lead color-black">${item.nombre} x ${item.cantidad}</p>
            <p class="lead">$${subtotal.toLocaleString()}</p>
        `;
        detalleCheckout.appendChild(div);
    });

    // Añadir domicilio
    const divDom = d.createElement("div");
    divDom.className = "d-flex justify-content-between align-items-center mb-16";
    divDom.innerHTML = `
        <p class="lead color-black">Domicilio</p>
        <p class="lead">$${VALOR_DOMICILIO.toLocaleString()}</p>
    `;
    detalleCheckout.appendChild(divDom);

    const total = subtotalGral + VALOR_DOMICILIO;
    totalCheckout.textContent = `$${total.toLocaleString()}`;
}

formCheckout.addEventListener("submit", async (e) => {
    e.preventDefault();

    const carrito = JSON.parse(localStorage.getItem("carrito_cliente")) || [];
    if (carrito.length === 0) {
        alert("Tu carrito está vacío");
        return;
    }

    const formData = new FormData(formCheckout);
    const clienteData = {
        nombre: formData.get("f-name"),
        apellido: formData.get("l-name"),
        email: formData.get("email"),
        celular: formData.get("phone"),
        direccion: formData.get("address"),
        direccion2: formData.get("address2") || "",
        descripcion: formData.get("noe") || "Pedido desde la web"
    };

    try {
        // 1. Crear o recuperar Cliente
        let idCliente;
        const resCliente = await fetch("http://localhost:3000/api/clientes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(clienteData)
        });

        const dataCliente = await resCliente.json();

        if (resCliente.status === 201) {
            idCliente = dataCliente.id;
        } else if (resCliente.status === 409) {
            // El email ya existe, lo buscamos para obtener el ID
            const resFind = await fetch(`http://localhost:3000/api/clientes?email=${clienteData.email}`);
            const dataFind = await resFind.json();
            if (resFind.ok) {
                idCliente = dataFind.id_cliente;
            } else {
                throw new Error("No se pudo recuperar la información del cliente existente");
            }
        } else {
            throw new Error(dataCliente.message || "Error al registrar cliente");
        }

        // 2. Preparar datos del pedido
        const metodoPago = formData.get("metodo-pago");
        let aumento = 0;
        let subtotalItems = 0;

        const productosPedido = carrito.map(item => {
            subtotalItems += parseFloat(item.precio) * item.cantidad;
            return {
                id_producto: item.id,
                precio: item.precio,
                cantidad: item.cantidad
            };
        });

        if (metodoPago === "contra-entrega") {
            aumento = subtotalItems * 0.05; // 5% de aumento
        }

        const pedidoData = {
            id_cliente: idCliente,
            descuento: 0,
            metodo_pago: metodoPago,
            aumento: aumento + VALOR_DOMICILIO, // Sumamos el domicilio al aumento como recargo por ahora
            productos: productosPedido
        };

        // 3. Crear Pedido
        const resPedido = await fetch("http://localhost:3000/api/pedidos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(pedidoData)
        });

        const dataPedido = await resPedido.json();
        if (!resPedido.ok) {
            throw new Error(dataPedido.message || "Error al crear el pedido");
        }

        // 4. Limpiar carrito y redirigir
        localStorage.removeItem("carrito_cliente");
        location.href = `thankyou.html?orden=${dataPedido.id}`;

    } catch (error) {
        console.error(error);
        alert("Hubo un error al procesar tu pedido: " + error.message);
    }
});

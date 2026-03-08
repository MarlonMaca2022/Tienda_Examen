const d = document;
const containerBurger = d.getElementById("lista-productos");
const contadorCarrito = d.querySelector(".contar-pro");

// Al cargar el documento
d.addEventListener("DOMContentLoaded", () => {
    loadProducts();
    updateCartCounter();
});

async function loadProducts() {
    try {
        const url = "http://localhost:3000/api/productos";
        const res = await fetch(url);
        const productos = await res.json();

        if (containerBurger) {
            renderProducts(productos, containerBurger);
        }
    } catch (error) {
        console.error("Error cargando productos:", error);
    }
}

function renderProducts(productos, container) {
    container.innerHTML = "";
    productos.forEach(p => {
        const col = d.createElement("div");
        col.className = "col-md-3 py-3 py-md-0";
        col.style.marginBottom = "30px";

        col.innerHTML = `
            <div class="card producto" data-id="${p.id}" data-price="${p.precio}" data-name="${p.nombre}" data-image="${p.imagen}">
                <img src="${p.imagen}" alt="${p.nombre}" style="height: 200px; object-fit: cover;">
                <div class="card-body">
                    <h3>${p.nombre}</h3>
                    <p>${p.descripcion}</p>
                    <h5>$${p.precio} <span class="btn-product" style="cursor:pointer;"><i class="fa-solid fa-basket-shopping"></i></span></h5>
                </div>
            </div>
        `;
        container.appendChild(col);
    });

    // Delegación de eventos para los botones de producto
    container.addEventListener("click", (e) => {
        if (e.target.closest(".btn-product")) {
            const card = e.target.closest(".card");
            const productInfo = {
                id: card.dataset.id,
                nombre: card.dataset.name,
                precio: card.dataset.price,
                imagen: card.dataset.image,
                cantidad: 1
            };
            addToCart(productInfo);
        }
    });
}

function addToCart(producto) {
    let carrito = JSON.parse(localStorage.getItem("carrito_cliente")) || [];

    // El usuario pide "agregar la informacion del producto a un arreglo", lo tomaremos literal
    carrito.push(producto);

    localStorage.setItem("carrito_cliente", JSON.stringify(carrito));
    updateCartCounter();
}

function updateCartCounter() {
    const carrito = JSON.parse(localStorage.getItem("carrito_cliente")) || [];
    if (contadorCarrito) {
        contadorCarrito.textContent = carrito.length;
    }
}

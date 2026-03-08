const d = document;
let nombreInput = d.getElementById("nombre-cli");
let apellidoInput = d.getElementById("apellido-cli");
let emailInput = d.getElementById("email-cli");
let celularInput = d.getElementById("celular-cli");
let direccionInput = d.getElementById("direccion-cli");
let direccion2Input = d.getElementById("direccion2-cli");
let descInput = d.getElementById("descripcion-cli");
let form = d.getElementById("formulario-cliente");
let titlePage = d.querySelector("h1");
let submitBtn = d.querySelector("button[type='submit']");

let clientUpdate = null;

d.addEventListener("DOMContentLoaded", () => {
    clientUpdate = JSON.parse(localStorage.getItem("clienteEdit"));
    if (clientUpdate) {
        // Modo Edición
        titlePage.textContent = "Actualizar Cliente";
        submitBtn.textContent = "Actualizar Cliente";

        nombreInput.value = clientUpdate.nombre;
        apellidoInput.value = clientUpdate.apellido;
        emailInput.value = clientUpdate.email;
        celularInput.value = clientUpdate.celular;
        direccionInput.value = clientUpdate.direccion;
        direccion2Input.value = clientUpdate.direccion2 || "";
        descInput.value = clientUpdate.descripcion || "";
    }
});

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    let data = {
        nombre: nombreInput.value,
        apellido: apellidoInput.value,
        email: emailInput.value,
        celular: celularInput.value,
        direccion: direccionInput.value,
        direccion2: direccion2Input.value,
        descripcion: descInput.value
    };

    if (clientUpdate) {
        sendUpdateClient(data, clientUpdate.id_cliente);
    } else {
        sendCreateClient(data);
    }
});

async function sendCreateClient(data) {
    let url = "http://localhost:3000/api/clientes";
    try {
        let respuesta = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        if (respuesta.status === 406) {
            alert("Error en los datos enviados.");
        } else {
            let res = await respuesta.json();
            alert(res.message || "Cliente creado con éxito");
            location.href = "listado-clientes.html";
        }
    } catch (error) {
        console.log(error);
    }
}

async function sendUpdateClient(data, id) {
    let url = `http://localhost:3000/api/clientes/${id}`;
    try {
        let respuesta = await fetch(url, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        if (respuesta.status === 406) {
            alert("Error al actualizar el cliente.");
        } else {
            let res = await respuesta.json();
            alert(res.message || "Cliente actualizado");
            localStorage.removeItem("clienteEdit");
            location.href = "listado-clientes.html";
        }
    } catch (error) {
        console.log(error);
    }
}

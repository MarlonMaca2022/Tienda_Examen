const d = document;
let rolSelect = d.getElementById("rol");
let usuarioInput = d.getElementById("usuario");
let passInput = d.getElementById("contrasena");
let confirmPassInput = d.getElementById("confirmar_contrasena");
let form = d.getElementById("formulario-usuario");
let titlePage = d.querySelector("h1");
let submitBtn = d.querySelector("button[type='submit']");

let userUpdate = null;

d.addEventListener("DOMContentLoaded", () => {
    userUpdate = JSON.parse(localStorage.getItem("usuarioEdit"));
    if (userUpdate) {
        // Modo Edición
        titlePage.textContent = "Actualizar Usuario";
        submitBtn.textContent = "Actualizar Usuario";

        rolSelect.value = userUpdate.rol;
        usuarioInput.value = userUpdate.usuario;

        // En edición, las contraseñas suelen ser opcionales
        passInput.required = false;
        confirmPassInput.required = false;

        // Ayuda visual
        let labelPass = d.querySelector("label[for='contrasena']");
        labelPass.textContent = "Nueva Contraseña (dejar en blanco para no cambiar)";
    }
});

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Validar contraseñas si se ingresaron
    if (passInput.value !== confirmPassInput.value) {
        alert("Las contraseñas no coinciden");
        return;
    }

    let data = {
        rol: rolSelect.value,
        usuario: usuarioInput.value
    };

    if (passInput.value) {
        data.contrasena = passInput.value;
    }

    if (userUpdate) {
        sendUpdateUser(data, userUpdate.id);
    } else {
        if (!passInput.value) {
            alert("La contraseña es obligatoria para nuevos usuarios");
            return;
        }
        sendCreateUser(data);
    }
});

async function sendCreateUser(data) {
    let url = "http://localhost:3000/api/usuarios";
    try {
        let respuesta = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        if (respuesta.status === 406) {
            alert("Error: El usuario ya existe o datos no válidos.");
        } else {
            let res = await respuesta.json();
            alert(res.message || "Usuario creado con éxito");
            location.href = "listado-usuarios.html";
        }
    } catch (error) {
        console.log(error);
    }
}

async function sendUpdateUser(data, id) {
    let url = `http://localhost:3000/api/usuarios/${id}`;
    try {
        let respuesta = await fetch(url, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        if (respuesta.status === 406) {
            alert("Error al actualizar el usuario.");
        } else {
            let res = await respuesta.json();
            alert(res.message || "Usuario actualizado");
            localStorage.removeItem("usuarioEdit");
            location.href = "listado-usuarios.html";
        }
    } catch (error) {
        console.log(error);
    }
}

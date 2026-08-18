document.getElementById("loginForm").addEventListener("submit", async function (e) {

    e.preventDefault();

    const usuario = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const tipo = document.getElementById("tipoUsuario").value;

    if (tipo === "admin") {

        if (usuario === "admin@gym.com" && password === "1234") {
            window.location.href = "admin.html";
        } else {
            alert("Credenciales de administrador incorrectas");
        }

    } else {

        // CLIENTE → DNI y contraseña deben ser iguales
        if (!usuario || !password) {
            alert("Ingrese DNI y contraseña");
            return;
        }

        if (usuario !== password) {
            alert("La contraseña debe ser igual al DNI");
            return;
        }

        try {

            const response = await fetch(
                `http://localhost:3000/api/clientes/${usuario}`
            );

            if (!response.ok) {
                alert("Cliente no encontrado");
                return;
            }

            const cliente = await response.json();

            if (!cliente.activo) {
                alert("Cliente inactivo");
                return;
            }

            localStorage.setItem("clienteDNI", usuario);
            window.location.href = "cliente.html";

        } catch (error) {
            console.error(error);
        }
    }
});

function volverLogin() {

    localStorage.clear(); // limpia todo
    window.location.href = "index.html";

}

function logout() {

    localStorage.removeItem("clienteDNI");
    localStorage.removeItem("tipoUsuario");

    window.location.href = "index.html";
}

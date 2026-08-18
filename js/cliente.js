async function cargarTurnosCliente() {

    const contenedor = document.getElementById("turnosDisponibles");
    contenedor.innerHTML = "";

    try {

        const response = await fetch("http://localhost:3000/api/turnos");
        const turnos = await response.json();

        const turnosActivos = turnos.filter(t => !t.cancelado);

        if (turnosActivos.length === 0) {
            contenedor.innerHTML = "<p>No hay turnos disponibles</p>";
            return;
        }

        for (let t of turnosActivos) {

            // ESTA RUTA DEBE EXISTIR EN BACKEND
            const resCantidad = await fetch(
                `http://localhost:3000/api/inscripciones/cantidad/${t._id}`
            );

            if (!resCantidad.ok) {
                console.error("Error en ruta cantidad");
                continue;
            }

            const dataCantidad = await resCantidad.json();

            contenedor.innerHTML += `
                <div class="card">
                    <p><strong>Actividad:</strong> ${t.descripcion}</p>
                    <p><strong>Fecha:</strong> ${new Date(t.fecha).toLocaleDateString()}</p>
                    <p><strong>Hora:</strong> ${t.hora}</p>
                    <p><strong>Inscriptos:</strong> ${dataCantidad.cantidad} / ${t.cupo}</p>

                    <button onclick="anotarse('${t._id}')">
                        Anotarse
                    </button>

                    <button onclick="cancelarInscripcion('${t._id}')">
                        Cancelar
                    </button>
                </div>
            `;
        }

    } catch (error) {
        console.error("Error cargando turnos:", error);
    }
}

async function cargarEstadoCuota() {

    const dni = localStorage.getItem("clienteDNI");
    if (!dni) return;

    try {
        const response = await fetch(`http://localhost:3000/api/clientes/${dni}`);
        const cliente = await response.json();

        const estadoDiv = document.getElementById("estadoCuota");

        if (!cliente.fechaVencimiento) {
            estadoDiv.innerHTML =
                "<p style='color:red;'>Sin fecha de vencimiento</p>";
            return;
        }

        const hoy = new Date();
        const vencimiento = new Date(cliente.fechaVencimiento);

        if (hoy > vencimiento) {
            estadoDiv.innerHTML =
                `<p style='color:red;'>Debe cuota (Venció el ${vencimiento.toLocaleDateString()})</p>`;
        } else {
            estadoDiv.innerHTML =
                `<p style='color:lightgreen;'>Cuota al día (Vence el ${vencimiento.toLocaleDateString()})</p>`;
        }

    } catch (error) {
        console.error("Error estado cuota:", error);
    }
}

async function anotarse(turnoId) {

    const dni = localStorage.getItem("clienteDNI");

    const response = await fetch("http://localhost:3000/api/inscripciones", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            clienteDni: dni,
            turnoId: turnoId
        })
    });

    const data = await response.json();

    if (response.ok) {
        alert("Inscripción realizada");
        cargarTurnosCliente();
    } else {
        alert(data.error);
    }
}

async function cancelarInscripcion(turnoId) {

    const dni = localStorage.getItem("clienteDNI");

    const response = await fetch(
        "http://localhost:3000/api/inscripciones/cancelar",
        {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                clienteDni: dni,
                turnoId: turnoId
            })
        }
    );

    const data = await response.json();

    if (response.ok) {
        alert("Inscripción cancelada");
        cargarTurnosCliente();
    } else {
        alert(data.error);
    }
}

function volverLogin() {
    localStorage.clear();
    window.location.href = "index.html";
}

window.onload = function() {
    cargarTurnosCliente();
    cargarEstadoCuota();
};

async function cargarTurnosCliente() {
    const contenedor = document.getElementById("turnosDisponibles");
    contenedor.innerHTML = "";

    try {
        const response = await fetch("http://localhost:3000/api/turnos");
        const turnos = await response.json();
        const turnosActivos = turnos.filter(t => !t.cancelado);

        if (turnosActivos.length === 0) {
            contenedor.innerHTML = "<p class='empty-state'>No hay turnos disponibles</p>";
            return;
        }

        const cards = [];

        for (let t of turnosActivos) {
            const resCantidad = await fetch(
                `http://localhost:3000/api/inscripciones/cantidad/${t._id}`
            );

            if (!resCantidad.ok) {
                console.error("Error en ruta cantidad");
                continue;
            }

            const dataCantidad = await resCantidad.json();

            cards.push(`
                <article class="client-turn-card">
                    <div class="turn-card-title">
                        <h3>${t.descripcion || "Actividad"}</h3>
                        <span class="turn-capacity">${dataCantidad.cantidad} / ${t.cupo}</span>
                    </div>

                    <div class="turn-details">
                        <div>
                            <span class="item-label">Fecha</span>
                            <span class="item-value">${new Date(t.fecha).toLocaleDateString()}</span>
                        </div>
                        <div>
                            <span class="item-label">Hora</span>
                            <span class="item-value">${t.hora}</span>
                        </div>
                    </div>

                    <div class="client-actions">
                        <button onclick="anotarse('${t._id}')">Anotarse</button>
                        <button onclick="cancelarInscripcion('${t._id}')" class="cancel-btn">Cancelar</button>
                    </div>
                </article>
            `);
        }

        contenedor.innerHTML = cards.join("");
    } catch (error) {
        console.error("Error cargando turnos:", error);
    }
}

async function cargarEstadoCuota() {
    const dni = localStorage.getItem("clienteDNI");
    if (!dni) return;

    try {
        const response = await fetch(`http://localhost:3000/api/clientes/${dni}`);
        const cliente = await response.json();
        const estadoDiv = document.getElementById("estadoCuota");

        if (!cliente.fechaVencimiento) {
            estadoDiv.innerHTML = "<span class='quota-pill warning'>Sin fecha de vencimiento</span>";
            return;
        }

        const hoy = new Date();
        const vencimiento = new Date(cliente.fechaVencimiento);
        const fecha = vencimiento.toLocaleDateString();

        if (hoy > vencimiento) {
            estadoDiv.innerHTML = `<span class="quota-pill debt">Debe cuota - vencio el ${fecha}</span>`;
        } else {
            estadoDiv.innerHTML = `<span class="quota-pill ok">Cuota al dia - vence el ${fecha}</span>`;
        }
    } catch (error) {
        console.error("Error estado cuota:", error);
    }
}

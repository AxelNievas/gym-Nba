let clientesGlobal = [];

// ------------------- CLIENTES -------------------

async function agregarCliente() {

    const nombre = document.getElementById("nombreCliente").value;
    const dni = document.getElementById("dniCliente").value;
    const categoria = document.getElementById("categoria").value;

    if (!nombre || !dni) {
        alert("Complete todos los campos");
        return;
    }

    try {

        const response = await fetch("http://localhost:3000/api/clientes", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                nombre,
                dni,
                categoria
            })
        });

        const data = await response.json();

        if (response.ok) {
            alert("Cliente creado correctamente");
        } else {
            alert(data.error);
        }

    } catch (error) {
        console.error(error);
    }
}



async function cargarClientes() {

    const contenedor = document.getElementById("listaClientes");
    contenedor.innerHTML = "";

    const response = await fetch("http://localhost:3000/api/clientes");
    const clientes = await response.json();

    clientesGlobal = clientes;

    mostrarClientes(clientes);
}

function mostrarClientes(clientes) {

    const contenedor = document.getElementById("listaClientes");
    contenedor.innerHTML = "";

    if (clientes.length === 0) {
        contenedor.innerHTML = "<p>No hay clientes para mostrar</p>";
        return;
    }

    clientes.forEach(c => {

        contenedor.innerHTML += `
            <div class="card">
                <p><strong>Nombre:</strong> ${c.nombre}</p>
                <p><strong>DNI:</strong> ${c.dni}</p>
                <p><strong>Categoría:</strong> ${c.categoria}</p>
                <p><strong>Activo:</strong> ${c.activo ? "Sí" : "No"}</p>

                ${c.activo 
                    ? `<button onclick="darBajaCliente('${c.dni}')">
                        Dar de baja
                       </button>` 
                    : `<p style="color:red;">Cliente inactivo</p>`
                }
            </div>
        `;
    });
}


function bajaLogica(dni) {
    const cliente = clientes.find(c => c.dni === dni);
    if (cliente) {
        cliente.activo = false;
        mostrarClientes();
    }
}

async function modificarCliente() {

    const dni = document.getElementById("dniModificar").value;
    const nombre = document.getElementById("nombreModificar").value;
    const categoria = document.getElementById("categoriaModificar").value;

    if (!dni) {
        alert("Ingrese DNI");
        return;
    }

    try {

        const response = await fetch(`http://localhost:3000/api/clientes/${dni}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                nombre,
                categoria
            })
        });

        const data = await response.json();

        if (response.ok) {
            alert("Cliente modificado correctamente");
        } else {
            alert(data.mensaje || data.error);
        }

    } catch (error) {
        console.error(error);
    }
}

function mostrarClientes(clientes) {

    const contenedor = document.getElementById("listaClientes");
    contenedor.innerHTML = "";

    if (clientes.length === 0) {
        contenedor.innerHTML = "<p>No hay clientes para mostrar</p>";
        return;
    }

    clientes.forEach(c => {

        contenedor.innerHTML += `
            <div class="card">
                <p><strong>Nombre:</strong> ${c.nombre}</p>
                <p><strong>DNI:</strong> ${c.dni}</p>
                <p><strong>Categoría:</strong> ${c.categoria}</p>
                <p><strong>Activo:</strong> ${c.activo ? "Sí" : "No"}</p>

                ${c.activo ? 
                    `<button onclick="darBajaCliente('${c.dni}')">
                        Dar de baja
                    </button>` 
                    : "<p style='color:red;'>Cliente inactivo</p>"
                }
            </div>
        `;
    });
}

async function inscribirCliente() {

    const dni = String(document.getElementById("clienteSelect").value).trim();
    const turnoId = document.getElementById("turnoSelect").value;

    console.log("DNI enviado:", dni);
    console.log("DNI recibido:", clienteDni);

    try {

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

        if (!response.ok) {
            alert(data.error);
            return;
        }

        alert("Inscripción realizada correctamente");

    } catch (error) {
        console.error(error);
    }
}

async function darBajaCliente(dni) {

    if (!confirm("¿Seguro que querés dar de baja este cliente?")) return;

    try {

        const response = await fetch(
            `http://localhost:3000/api/clientes/baja/${dni}`,
            {
                method: "PUT"
            }
        );

        if (!response.ok) {
            alert("Error al dar de baja");
            return;
        }

        alert("Cliente dado de baja correctamente");

        cargarClientes();

    } catch (error) {
        console.error(error);
    }
}

//----------- TURNOS E INSCRIPCIONES -----------------
async function crearTurno() {

    const fecha = document.getElementById("fechaTurno").value;
    const hora = document.getElementById("horaTurno").value;
    const cupo = document.getElementById("cupoTurno").value;

    try {

        const response = await fetch("http://localhost:3000/api/turnos", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                fecha,
                hora,
                cupo,
                descripcion: document.getElementById("descripcionTurno").value
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.error);
            return;
        }

        alert("Turno creado correctamente");

        cargarTurnos();

    } catch (error) {
        console.error(error);
    }
}

async function cargarTurnos() {

    const contenedor = document.getElementById("listaTurnos");
    contenedor.innerHTML = "";

    try {

        const response = await fetch("http://localhost:3000/api/turnos");
        const turnos = await response.json();

        const turnosActivos = turnos.filter(t => !t.cancelado);

        if (turnosActivos.length === 0) {
            contenedor.innerHTML = "<p>No hay turnos activos</p>";
            return;
        }

        for (let t of turnosActivos) {

            let cantidad = 0;

            try {
                const resCantidad = await fetch(
                    `http://localhost:3000/api/inscripciones/cantidad/${t._id}`
                );
                const dataCantidad = await resCantidad.json();
                cantidad = dataCantidad.cantidad;
            } catch (err) {
                console.log("Error al traer cantidad");
            }

            contenedor.innerHTML += `
                <div class="card">
                    <p><strong>Fecha:</strong> ${new Date(t.fecha).toLocaleDateString()}</p>
                    <p><strong>Hora:</strong> ${t.hora}</p>
                    <p><strong>Inscriptos:</strong> ${cantidad} / ${t.cupo}</p>

                    <button onclick="cancelarTurno('${t._id}')">
                        Cancelar
                    </button>
                </div>
            `;
        }

    } catch (error) {
        console.error("Error cargando turnos:", error);
    }
}



async function cancelarTurno(id) {

    if (!confirm("¿Seguro que querés cancelar este turno?")) return;

    try {

        const response = await fetch(
            `http://localhost:3000/api/turnos/cancelar/${id}`,
            {
                method: "PUT"
            }
        );

        if (!response.ok) {
            alert("Error al cancelar turno");
            return;
        }

        alert("Turno cancelado correctamente");

        cargarTurnos(); // solo recargamos

    } catch (error) {
        console.error(error);
    }
}


function mostrarTurnos() {
    const contenedor = document.getElementById("listaTurnos");
    if (!contenedor) return;

    contenedor.innerHTML = "";

    turnos.forEach(t => {
        const cantidadInscriptos = inscripciones.filter(i => i.turnoId === t.id).length;

        contenedor.innerHTML += `
            <div class="card">
                <p>Fecha: ${t.fecha}</p>
                <p>Hora: ${t.hora}</p>
                <p>Cupo: ${t.cupo}</p>
                <p>Inscriptos: ${cantidadInscriptos}</p>
                <p>Disponible: ${t.cupo - cantidadInscriptos}</p>
                <p>Cancelado: ${t.cancelado ? "Sí" : "No"}</p>
                <button onclick="cancelarTurno(${t.id})">
                    Cancelar Turno
                </button>
            </div>
        `;
    });
}
function filtrarCategoria(cat) {
    const contenedor = document.getElementById("listaClientes");
    contenedor.innerHTML = "";

    const filtrados = cat 
        ? clientes.filter(c => c.categoria === cat)
        : clientes;

    filtrados.forEach(c => {
        contenedor.innerHTML += `
            <div class="card">
                <p>${c.nombre} - ${c.categoria}</p>
            </div>
        `;
    });
}
function buscarCliente() {
    const dni = document.getElementById("buscarDNI").value;
    const cliente = clientes.find(c => c.dni === dni);

    if (cliente) {
        alert(`
        Nombre: ${cliente.nombre}
        Categoría: ${cliente.categoria}
        Cuota Paga: ${cliente.cuotaPaga ? "Sí" : "Debe cuota"}
        `);
    } else {
        alert("Cliente no encontrado");
    }
}
function actualizarSelects() {

    const clienteSelect = document.getElementById("clienteSelect");
    const turnoSelect = document.getElementById("turnoSelect");

    if (!clienteSelect || !turnoSelect) return;

    clienteSelect.innerHTML = "";
    turnoSelect.innerHTML = "";

    clientes.filter(c => c.activo).forEach(c => {
        clienteSelect.innerHTML += `
            <option value="${c.dni}">
                ${c.nombre} - ${c.dni}
            </option>
        `;
    });

    turnos.filter(t => !t.cancelado).forEach(t => {
        turnoSelect.innerHTML += `
            <option value="${t.id}">
                ${t.fecha} ${t.hora}
            </option>
        `;
    });
}
function cantidadPersonasPorPeriodo() {

    const desde = new Date(document.getElementById("fechaDesde").value);
    const hasta = new Date(document.getElementById("fechaHasta").value);

    let resultado = "";

    turnos.forEach(t => {

        const fechaTurno = new Date(t.fecha);

        if (fechaTurno >= desde && fechaTurno <= hasta) {

            const cantidad = inscripciones.filter(i => i.turnoId === t.id).length;

            resultado += `
            Turno ${t.fecha} ${t.hora}: ${cantidad} personas
            \n`;
        }
    });

    alert(resultado);
}

async function cargarSelectClientes() {

    const select = document.getElementById("clienteSelect");
    select.innerHTML = "";

    const response = await fetch("http://localhost:3000/api/clientes");
    const clientes = await response.json();

    clientes.forEach(c => {
        if (c.activo) {
            select.innerHTML += `
                <option value="${c._id}">
                    ${c.nombre} - ${c.dni}
                </option>
            `;
        }
    });
}


async function cargarSelectTurnos() {

    const select = document.getElementById("turnoSelect");
    select.innerHTML = "";

    const response = await fetch("http://localhost:3000/api/turnos");
    const turnos = await response.json();

    turnos.forEach(t => {
        if (!t.cancelado) {
            select.innerHTML += `
                <option value="${t._id}">
                    ${new Date(t.fecha).toLocaleDateString()} - ${t.hora}
                </option>
            `;
        }
    });
}

async function inscribirCliente() {

    const dni = document.getElementById("clienteSelect").value;
    const turnoId = document.getElementById("turnoSelect").value;

    try {

        const response = await fetch("http://localhost:3000/api/inscripciones", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                clienteDni: dni,   // ✅ CORRECTO
                turnoId: turnoId
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.error);
            return;
        }

        alert("Inscripción realizada correctamente");

    } catch (error) {
        console.error(error);
    }
}

function filtrarCategoria(categoria) {

    const contenedor = document.getElementById("listaClientes");
    contenedor.innerHTML = "";

    if (categoria === "Todas") {
        cargarClientes();
        return;
    }

    const filtrados = clientesGlobal.filter(c =>
        c.categoria && c.categoria.trim().toUpperCase() === categoria.toUpperCase()
    );

    filtrados.forEach(c => {
        contenedor.innerHTML += `
            <div class="card">
                <p>Nombre: ${c.nombre}</p>
                <p>DNI: ${c.dni}</p>
                <p>Categoría: ${c.categoria}</p>
                <p>Activo: ${c.activo ? "Sí" : "No"}</p>
            </div>
        `;
    });
}

async function buscarCliente() {

    const dni = document.getElementById("buscarDni").value;

    if (!dni) {
        alert("Ingrese un DNI");
        return;
    }

    const contenedor = document.getElementById("listaClientes");
    contenedor.innerHTML = "";

    try {

        const response = await fetch(`http://localhost:3000/api/clientes/${dni}`);

        if (!response.ok) {
            contenedor.innerHTML = "<p>Cliente no encontrado</p>";
            return;
        }

        const cliente = await response.json();

        contenedor.innerHTML = `
            <div class="card">
                <p><strong>Nombre:</strong> ${cliente.nombre}</p>
                <p><strong>DNI:</strong> ${cliente.dni}</p>
                <p><strong>Categoría:</strong> ${cliente.categoria}</p>
                <p><strong>Activo:</strong> ${cliente.activo ? "Sí" : "No"}</p>
            </div>
        `;

    } catch (error) {
        console.error(error);
    }
}

async function registrarPago() {

    const dni = document.getElementById("dniPago").value;

    if (!dni) {
        alert("Ingrese DNI");
        return;
    }

    const response = await fetch(
        `http://localhost:3000/api/clientes/pagar/${dni}`,
        {
            method: "POST"
        }
    );

    const data = await response.json();

    if (response.ok) {
        alert("Pago registrado correctamente");
    } else {
        alert(data.mensaje || data.error);
    }
}

async function verIngresos() {

    const desde = document.getElementById("fechaDesde").value;
    const hasta = document.getElementById("fechaHasta").value;

    const response = await fetch(
        `http://localhost:3000/api/clientes/ingresos?desde=${desde}&hasta=${hasta}`
    );

    const data = await response.json();

    if (!response.ok) {
        alert(data.error);
        return;
    }

    document.getElementById("resultadoIngresos").innerHTML =
        `<p>Total recaudado: $${data.totalRecaudado}</p>
         <p>Cantidad de pagos: ${data.cantidadPagos}</p>`;
}

async function calcularInscripcionesPeriodo() {

    const desde = document.getElementById("desdeInscripciones").value;
    const hasta = document.getElementById("hastaInscripciones").value;

    if (!desde || !hasta) {
        alert("Seleccioná ambas fechas");
        return;
    }

    const response = await fetch(
        `http://localhost:3000/api/inscripciones/por-periodo?desde=${desde}&hasta=${hasta}`
    );

    const data = await response.json();

    document.getElementById("resultadoInscripciones").innerText =
        "Cantidad de clientes anotados: " + data.cantidad;
}

async function eliminarInactivos() {

    if (!confirm("¿Seguro que querés eliminar todos los clientes inactivos?")) {
        return;
    }

    const response = await fetch(
        "http://localhost:3000/api/clientes/inactivos",
        {
            method: "DELETE"
        }
    );

    const data = await response.json();

    document.getElementById("resultadoBorrado").innerText =
        data.mensaje || data.error;

    cargarClientes(); // refresca listado
}

function volverLogin() {
    localStorage.clear();
    window.location.href = "index.html";
}

window.onload = function () {
    cargarClientes();
    cargarTurnos();
    cargarSelectClientes();
    cargarSelectTurnos();
};

function renderClienteAdmin(cliente, mostrarAccion = true) {
    return `
        <div class="admin-list-card">
            <div>
                <span class="item-label">Nombre</span>
                <span class="item-value">${cliente.nombre}</span>
            </div>
            <div>
                <span class="item-label">DNI</span>
                <span class="item-value">${cliente.dni}</span>
            </div>
            <div>
                <span class="item-label">Categoria</span>
                <span class="item-value">${cliente.categoria}</span>
            </div>
            <div>
                <span class="item-label">Estado</span>
                <span class="status-pill ${cliente.activo ? "active" : "inactive"}">
                    ${cliente.activo ? "Activo" : "Inactivo"}
                </span>
            </div>
            ${
                mostrarAccion && cliente.activo
                    ? `<button onclick="darBajaCliente('${cliente.dni}')">Dar de baja</button>`
                    : `<span class="item-value">Sin acciones</span>`
            }
        </div>
    `;
}

function mostrarClientes(clientes) {
    const contenedor = document.getElementById("listaClientes");
    contenedor.innerHTML = "";

    if (!clientes || clientes.length === 0) {
        contenedor.innerHTML = "<p class='empty-state'>No hay clientes para mostrar</p>";
        return;
    }

    contenedor.innerHTML = clientes.map(c => renderClienteAdmin(c)).join("");
}

async function cargarTurnos() {
    const contenedor = document.getElementById("listaTurnos");
    contenedor.innerHTML = "";

    try {
        const response = await fetch("http://localhost:3000/api/turnos");
        const turnos = await response.json();
        const turnosActivos = turnos.filter(t => !t.cancelado);

        if (turnosActivos.length === 0) {
            contenedor.innerHTML = "<p class='empty-state'>No hay turnos activos</p>";
            return;
        }

        const cards = [];

        for (let t of turnosActivos) {
            let cantidad = 0;

            try {
                const resCantidad = await fetch(
                    `http://localhost:3000/api/inscripciones/cantidad/${t._id}`
                );
                const dataCantidad = await resCantidad.json();
                cantidad = dataCantidad.cantidad;
            } catch (err) {
                console.log("Error al traer cantidad");
            }

            cards.push(`
                <div class="admin-list-card">
                    <div>
                        <span class="item-label">Actividad</span>
                        <span class="item-value">${t.descripcion || "Sin descripcion"}</span>
                    </div>
                    <div>
                        <span class="item-label">Fecha</span>
                        <span class="item-value">${new Date(t.fecha).toLocaleDateString()}</span>
                    </div>
                    <div>
                        <span class="item-label">Hora</span>
                        <span class="item-value">${t.hora}</span>
                    </div>
                    <div>
                        <span class="item-label">Inscriptos</span>
                        <span class="item-value">${cantidad} / ${t.cupo}</span>
                    </div>
                    <button onclick="cancelarTurno('${t._id}')">Cancelar</button>
                </div>
            `);
        }

        contenedor.innerHTML = cards.join("");
    } catch (error) {
        console.error("Error cargando turnos:", error);
    }
}

async function cargarSelectClientes() {
    const select = document.getElementById("clienteSelect");
    select.innerHTML = "";

    const response = await fetch("http://localhost:3000/api/clientes");
    const clientes = await response.json();

    clientes
        .filter(c => c.activo)
        .forEach(c => {
            select.innerHTML += `
                <option value="${c.dni}">
                    ${c.nombre} - ${c.dni}
                </option>
            `;
        });
}

function filtrarCategoria(categoria) {
    const contenedor = document.getElementById("listaClientes");
    contenedor.innerHTML = "";

    if (categoria === "Todas") {
        cargarClientes();
        return;
    }

    const filtrados = clientesGlobal.filter(c =>
        c.categoria && c.categoria.trim().toUpperCase() === categoria.toUpperCase()
    );

    if (filtrados.length === 0) {
        contenedor.innerHTML = "<p class='empty-state'>No hay clientes en esta categoria</p>";
        return;
    }

    contenedor.innerHTML = filtrados.map(c => renderClienteAdmin(c, false)).join("");
}

async function buscarCliente() {
    const dni = document.getElementById("buscarDni").value;

    if (!dni) {
        alert("Ingrese un DNI");
        return;
    }

    const contenedor = document.getElementById("listaClientes");
    contenedor.innerHTML = "";

    try {
        const response = await fetch(`http://localhost:3000/api/clientes/${dni}`);

        if (!response.ok) {
            contenedor.innerHTML = "<p class='empty-state'>Cliente no encontrado</p>";
            return;
        }

        const cliente = await response.json();
        contenedor.innerHTML = renderClienteAdmin(cliente);
    } catch (error) {
        console.error(error);
    }
}


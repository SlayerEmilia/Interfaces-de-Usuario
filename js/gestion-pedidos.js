
// ========================================
// PEDIDOS INGRESADOS Y PROCESAMIENTO
// INTEGRANTE 4 · RIU 5 Y RIU 7
// Proyecto: SUPERGATO
// Comparte pedidosSupergato con Integrante 2
// ========================================

const GP_CLAVE_PEDIDOS = "pedidosSupergato";
let gpPedidoSeleccionado = null;

// ========================================
// 1. FUNCIONES GENERALES
// ========================================

function gpLeerPedidos() {
    try {
        const datos = JSON.parse(
            localStorage.getItem(GP_CLAVE_PEDIDOS)
        );
        return Array.isArray(datos) ? datos : [];
    } catch {
        return [];
    }
}

function gpGuardarPedidos(pedidos) {
    localStorage.setItem(
        GP_CLAVE_PEDIDOS,
        JSON.stringify(pedidos)
    );
}

function gpFormato(valor) {
    return "$" + Number(valor || 0).toLocaleString("es-CL");
}

function gpFecha(fecha) {
    if (!fecha) return "—";

    const d = new Date(fecha);

    return Number.isNaN(d.getTime())
        ? "—"
        : d.toLocaleDateString("es-CL");
}

function gpTexto(elemento, valor) {
    if (elemento) {
        elemento.textContent = valor ?? "";
    }
}

function gpInicializarProcesamiento() {

    const listado = document.getElementById("gp-paso-listado");
    const detalle = document.getElementById("gp-paso-detalle");
    const tabla = document.getElementById("gp-lista-proceso");
    const botonProcesar = document.getElementById("gp-procesar-seleccionado");
    const botonAceptar = document.getElementById("gp-aceptar-proceso");
    const botonVolver = document.getElementById("gp-volver-listado");

    const seleccion = {
        id: null,
        pedido: null,
        validado: false
    };

    function obtenerItems(pedido) {
        if (Array.isArray(pedido.items)) return pedido.items;
        if (Array.isArray(pedido.productos)) return pedido.productos;
        if (Array.isArray(pedido.detalles)) return pedido.detalles;
        return [];
    }

    function guardarPedido() {
        const pedidos = gpLeerPedidos();

        const indice = pedidos.findIndex(
            p => String(p.id) === String(seleccion.id)
        );

        if (indice === -1 || gpEsFinalizado(pedidos[indice])) {
            return false;
        }

        pedidos[indice] = seleccion.pedido;
        gpGuardarPedidos(pedidos);

        return true;
    }

    function cargarListado() {

        const pedidos = gpLeerPedidos().filter(
            p => !gpEsFinalizado(p)
        );

        tabla.innerHTML = "";
        seleccion.id = null;
        seleccion.pedido = null;
        seleccion.validado = false;

        botonProcesar.disabled = true;

        if (pedidos.length === 0) {
            const fila = document.createElement("tr");
            const celda = document.createElement("td");

            celda.colSpan = 6;
            celda.textContent = "No hay pedidos pendientes de procesamiento.";

            fila.appendChild(celda);
            tabla.appendChild(fila);
            return;
        }

        pedidos.forEach(pedido => {

            const fila = document.createElement("tr");
            const cliente = pedido.cliente || {};

            const celdaRadio = document.createElement("td");
            const radio = document.createElement("input");

            radio.type = "radio";
            radio.name = "pedido-procesamiento";
            radio.value = pedido.id;

            radio.addEventListener("change", () => {
                seleccion.id = pedido.id;
                botonProcesar.disabled = false;

                tabla.querySelectorAll("tr").forEach(
                    tr => tr.classList.remove("seleccionado")
                );

                fila.classList.add("seleccionado");
            });

            celdaRadio.appendChild(radio);
            fila.appendChild(celdaRadio);

            const valores = [
                pedido.id,
                cliente.nombre || "Sin nombre",
                cliente.correo || "Sin correo",
                cliente.telefono || "Sin teléfono",
                gpFormato(pedido.total)
            ];

            valores.forEach(valor => {
                const celda = document.createElement("td");
                celda.textContent = valor;
                fila.appendChild(celda);
            });

            tabla.appendChild(fila);
        });
    }

    function mostrarDetalle(pedido) {

        const cliente = pedido.cliente || {};
        const items = obtenerItems(pedido);

        document.getElementById("gp-numero-pedido-detalle")
            .textContent = pedido.id;

        document.getElementById("gp-det-nombre").value =
            cliente.nombre || "";

        document.getElementById("gp-det-run").value =
            cliente.run || "";

        document.getElementById("gp-det-telefono").value =
            cliente.telefono || "";

        document.getElementById("gp-det-correo").value =
            cliente.correo || "";

        document.getElementById("gp-det-direccion").value =
            cliente.direccion || "";

        const tbody = document.getElementById("gp-det-items");
        tbody.innerHTML = "";

        if (items.length === 0) {
            const fila = document.createElement("tr");
            const celda = document.createElement("td");

            celda.colSpan = 4;
            celda.textContent = "Este pedido no tiene productos registrados.";

            fila.appendChild(celda);
            tbody.appendChild(fila);
        }

        items.forEach(item => {

            const fila = document.createElement("tr");

            const cantidad = Number(item.cantidad || 0);
            const precio = Number(item.precio || 0);
            const subtotal = Number(
                item.subtotal ?? cantidad * precio
            );

            [
                cantidad,
                item.nombre || "Producto",
                gpFormato(precio),
                gpFormato(subtotal)
            ].forEach(valor => {

                const celda = document.createElement("td");
                celda.textContent = valor;
                fila.appendChild(celda);

            });

            tbody.appendChild(fila);
        });

        document.getElementById("gp-det-total").textContent =
            gpFormato(pedido.total);

        const vb = pedido.vistosBuenos || {};

        const administracion =
            vb.administracion === "Aprobado" ? "Si" :
            vb.administracion === "Si" ? "Si" :
            vb.administracion === "Rechazado" ? "No" :
            vb.administracion === "No" ? "No" : "Pendiente";

        const stock =
            vb.stock === "Aprobado" ? "Si" :
            vb.stock === "Si" ? "Si" :
            vb.stock === "Rechazado" ? "No" :
            vb.stock === "No" ? "No" : "Pendiente";

        document.getElementById("gp-vb-administracion").value =
            administracion;

        document.getElementById("gp-vb-stock").value = stock;

        document.getElementById("gp-destino").value =
            pedido.destino || "";

        seleccion.validado =
            Number(pedido.etapa) >= 2 ||
            pedido.estado === "Aprobado";

        document.getElementById("gp-destino").disabled =
            !seleccion.validado;

        botonAceptar.disabled = false;

        botonAceptar.textContent =
            seleccion.validado ? "Enviar pedido" : "Aceptar";

        gpTexto(
            document.getElementById("gp-mensaje-proceso"),
            seleccion.validado
                ? "Pedido aprobado. Selecciona su destino."
                : "Revisa los vistos buenos de Administración y Stock."
        );
    }

    botonProcesar.addEventListener("click", () => {

        if (!seleccion.id) {
            alert("Primero selecciona un pedido.");
            return;
        }

        const pedido = gpLeerPedidos().find(
            p => String(p.id) === String(seleccion.id)
        );

        if (!pedido || gpEsFinalizado(pedido)) {
            alert("El pedido ya no está disponible para procesamiento.");
            cargarListado();
            return;
        }

        seleccion.pedido = pedido;

        listado.hidden = true;
        detalle.hidden = false;

        mostrarDetalle(pedido);
    });

    botonVolver.addEventListener("click", () => {

        detalle.hidden = true;
        listado.hidden = false;

        document.getElementById("gp-mensaje-proceso").textContent = "";

        cargarListado();
    });

    botonAceptar.addEventListener("click", () => {

        if (!seleccion.pedido) return;

        const mensaje = document.getElementById("gp-mensaje-proceso");

        if (!seleccion.validado) {

            const administracion =
                document.getElementById("gp-vb-administracion").value;

            const stock =
                document.getElementById("gp-vb-stock").value;

            if (administracion === "Pendiente" || stock === "Pendiente") {
                mensaje.textContent =
                    "Debes completar los dos vistos buenos.";
                return;
            }

            if (administracion === "No" || stock === "No") {

                seleccion.pedido.vistosBuenos = {
                    administracion: administracion === "Si"
                        ? "Aprobado" : "Rechazado",
                    stock: stock === "Si"
                        ? "Aprobado" : "Rechazado"
                };

                seleccion.pedido.estado = "Rechazado";

                if (!guardarPedido()) {
                    mensaje.textContent = "No se pudo guardar el rechazo.";
                    return;
                }

                mensaje.textContent =
                    "Pedido rechazado. No puede enviarse a destino.";

                botonAceptar.disabled = true;
                return;
            }

            seleccion.pedido.vistosBuenos = {
                administracion: "Aprobado",
                stock: "Aprobado"
            };

            seleccion.pedido.estado = "Aprobado";
            seleccion.pedido.etapa = 2;

            if (!guardarPedido()) {
                mensaje.textContent = "No se pudo guardar la aprobación.";
                return;
            }

            seleccion.validado = true;

            document.getElementById("gp-destino").disabled = false;

            botonAceptar.textContent = "Enviar pedido";

            mensaje.textContent =
                "Vistos buenos aprobados. Ahora selecciona Producción o Bodega.";

            return;
        }

        const destino = document.getElementById("gp-destino").value;

        if (!["Producción", "Bodega"].includes(destino)) {
            mensaje.textContent =
                "Debes seleccionar Producción o Bodega.";
            return;
        }

        if (!confirm(
            `¿Confirmas el envío del pedido ${seleccion.pedido.id} a ${destino}?`
        )) {
            return;
        }

        seleccion.pedido.destino = destino;
        seleccion.pedido.estado = "Enviado";
        seleccion.pedido.etapa = 3;
        seleccion.pedido.fechaEnvio = new Date().toISOString();

        if (!guardarPedido()) {
            mensaje.textContent = "No se pudo guardar el envío.";
            return;
        }

        mensaje.textContent =
            `Pedido enviado correctamente a ${destino}.`;

        botonAceptar.disabled = true;
        document.getElementById("gp-destino").disabled = true;
    });

    cargarListado();
}

// Comprueba si el pedido ya terminó.
function gpEsFinalizado(pedido) {
    const estado = String(pedido?.estado || "")
        .trim()
        .toLocaleLowerCase("es-CL");

    return estado === "enviado" ||
           estado === "rechazado";
}

// Validación del RUN chileno.
function gpValidarRun(run) {
    const limpio = String(run || "")
        .replace(/[^0-9kK]/g, "")
        .toUpperCase();

    if (!/^\d{7,8}[0-9K]$/.test(limpio)) {
        return false;
    }

    let suma = 0;
    let factor = 2;

    for (let i = limpio.length - 2; i >= 0; i--) {
        suma += Number(limpio[i]) * factor;
        factor = factor === 7 ? 2 : factor + 1;
    }

    const resto = 11 - (suma % 11);

    const digito = resto === 11
        ? "0"
        : resto === 10
            ? "K"
            : String(resto);

    return digito === limpio.slice(-1);
}

// Validación de teléfono móvil chileno.
function gpValidarTelefono(telefono) {
    const limpio = String(telefono || "")
        .replace(/[\s().-]/g, "");

    return /^(?:\+?56)?9\d{8}$/.test(limpio);
}

// ========================================
// 2. CARGA DE LAS INTERFACES
// ========================================

function cargarVistaPedidosIngresados(contenedor) {
    fetch("pedidos-ingresados.html")
        .then(respuesta => {
            if (!respuesta.ok) {
                throw new Error("No se pudo cargar pedidos-ingresados.html");
            }
            return respuesta.text();
        })
        .then(html => {
            contenedor.innerHTML = html;
            gpInicializarIngresados();
        })
        .catch(error => {
            contenedor.textContent =
                "No se pudo cargar la gestión de pedidos.";
            console.error(error);
        });
}

function cargarVistaProcesamiento(contenedor) {
    fetch("procesamiento.html")
        .then(respuesta => {
            if (!respuesta.ok) {
                throw new Error("No se pudo cargar procesamiento.html");
            }
            return respuesta.text();
        })
        .then(html => {
            contenedor.innerHTML = html;
            gpInicializarProcesamiento();
        })
        .catch(error => {
            contenedor.textContent =
                "No se pudo cargar el procesamiento de pedidos.";
            console.error(error);
        });
}

// ========================================
// 3. RIU 5: PEDIDOS INGRESADOS
// ========================================

function gpInicializarIngresados() {

    const buscar = document.getElementById("gp-buscar");
    const filtro = document.getElementById("gp-filtro-estado");
    const editar = document.getElementById("gp-editar");
    const eliminar = document.getElementById("gp-eliminar");
    const procesar = document.getElementById("gp-ir-procesamiento");
    const panel = document.getElementById("gp-panel-edicion");
    const dialogo = document.getElementById("gp-confirmar-eliminar");

    // Seleccionar un solo pedido.
    function seleccionar(id) {
        gpPedidoSeleccionado = id;

        const pedido = gpLeerPedidos().find(
            p => String(p.id) === String(id)
        );

        const bloqueado = !pedido || gpEsFinalizado(pedido);

        editar.disabled = bloqueado;
        eliminar.disabled = bloqueado;
        procesar.disabled = bloqueado;

        gpRenderLista();
    }

    // Mostrar pedidos y aplicar filtros.
    function gpRenderLista() {

        const pedidos = gpLeerPedidos();

        if (
            gpPedidoSeleccionado !== null &&
            !pedidos.some(
                p => String(p.id) === String(gpPedidoSeleccionado)
            )
        ) {
            gpPedidoSeleccionado = null;
        }

        const termino = buscar.value
            .trim()
            .toLocaleLowerCase("es-CL");

        const estado = filtro.value;

        const lista = pedidos.filter(p => {

            const cliente = p.cliente || {};

            const coincide = [
                p.id,
                cliente.nombre,
                cliente.run
            ].some(valor =>
                String(valor || "")
                    .toLocaleLowerCase("es-CL")
                    .includes(termino)
            );

            return coincide &&
                (!estado || p.estado === estado);
        });

        gpTexto(
            document.getElementById("gp-total-pedidos"),
            pedidos.length
        );

        const tbody = document.getElementById("gp-lista-pedidos");

        tbody.innerHTML = "";

        if (!lista.length) {

            const tr = document.createElement("tr");
            const td = document.createElement("td");

            td.colSpan = 6;

            td.textContent = pedidos.length
                ? "No hay pedidos que coincidan con la búsqueda."
                : "Todavía no hay pedidos registrados.";

            tr.appendChild(td);
            tbody.appendChild(tr);
        }

        lista.forEach(p => {

            const tr = document.createElement("tr");

            if (
                String(p.id) === String(gpPedidoSeleccionado)
            ) {
                tr.classList.add("seleccionado");
            }

            const radioTd = document.createElement("td");
            const radio = document.createElement("input");

            radio.type = "radio";
            radio.name = "gp-pedido-unico";

            radio.checked =
                String(p.id) === String(gpPedidoSeleccionado);

            radio.setAttribute(
                "aria-label",
                `Seleccionar pedido ${p.id}`
            );

            radio.addEventListener("change", () => {
                seleccionar(p.id);
            });

            radioTd.appendChild(radio);

            const cliente = p.cliente || {};

            [
                p.id,
                cliente.nombre || "Cliente sin nombre",
                gpFecha(p.fecha),
                gpFormato(p.total)
            ].forEach(valor => {

                const td = document.createElement("td");
                td.textContent = valor;
                tr.appendChild(td);

            });

            const estadoTd = document.createElement("td");
            const badge = document.createElement("span");

            badge.className =
                "gp-estado " +
                String(p.estado || "")
                    .toLowerCase()
                    .replaceAll(" ", "-");

            badge.textContent = p.estado || "Ingresado";

            estadoTd.appendChild(badge);

            tr.insertBefore(radioTd, tr.firstChild);
            tr.appendChild(estadoTd);

            tr.addEventListener("click", evento => {

                if (evento.target !== radio) {
                    radio.checked = true;
                    seleccionar(p.id);
                }

            });

            tbody.appendChild(tr);

        });

        const seleccionado = pedidos.find(
            p => String(p.id) === String(gpPedidoSeleccionado)
        );

        const bloqueado =
            !seleccionado || gpEsFinalizado(seleccionado);

        editar.disabled = bloqueado;
        eliminar.disabled = bloqueado;
        procesar.disabled = bloqueado;
    }

    // Búsqueda y filtros.
    buscar.addEventListener("input", gpRenderLista);
    filtro.addEventListener("change", gpRenderLista);

    // Abrir edición.
    editar.addEventListener("click", () => {

        const pedido = gpLeerPedidos().find(
            p => String(p.id) === String(gpPedidoSeleccionado)
        );

        if (!pedido) return;

        if (gpEsFinalizado(pedido)) {
            gpTexto(
                document.getElementById("gp-mensaje"),
                "Los pedidos enviados o rechazados ya no se pueden editar."
            );
            gpRenderLista();
            return;
        }

        const cliente = pedido.cliente || {};

        document.getElementById("gp-edit-nombre").value =
            cliente.nombre || "";

        document.getElementById("gp-edit-run").value =
            cliente.run || "";

        document.getElementById("gp-edit-telefono").value =
            cliente.telefono || "";

        document.getElementById("gp-edit-correo").value =
            cliente.correo || "";

        document.getElementById("gp-edit-direccion").value =
            cliente.direccion || "";

        panel.hidden = false;

        panel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });

    // Cerrar edición.
    document.getElementById("gp-cancelar-edicion")
        .addEventListener("click", () => {
            panel.hidden = true;
        });

    // Guardar edición y validar datos.
    document.getElementById("gp-form-edicion")
        .addEventListener("submit", evento => {

            evento.preventDefault();

            const pedidos = gpLeerPedidos();

            const pedido = pedidos.find(
                p => String(p.id) === String(gpPedidoSeleccionado)
            );

            if (!pedido) return;

            if (gpEsFinalizado(pedido)) {
                panel.hidden = true;

                gpTexto(
                    document.getElementById("gp-mensaje"),
                    "No se pueden modificar pedidos enviados o rechazados."
                );

                gpRenderLista();
                return;
            }

            const cliente = {

                nombre: document.getElementById("gp-edit-nombre")
                    .value.trim(),

                run: document.getElementById("gp-edit-run")
                    .value.trim(),

                telefono: document.getElementById("gp-edit-telefono")
                    .value.trim(),

                correo: document.getElementById("gp-edit-correo")
                    .value.trim(),

                direccion: document.getElementById("gp-edit-direccion")
                    .value.trim()

            };

            if (
                cliente.nombre.length < 3 ||
                cliente.direccion.length < 5
            ) {
                alert("Revisa el nombre y la dirección del cliente.");
                return;
            }

            if (!gpValidarRun(cliente.run)) {
                alert("El RUN ingresado no es válido. Revisa el dígito verificador.");
                return;
            }

            if (!gpValidarTelefono(cliente.telefono)) {
                alert("Ingresa un teléfono chileno válido.");
                return;
            }

            if (
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cliente.correo)
            ) {
                alert("Ingresa un correo electrónico válido.");
                return;
            }

            pedido.cliente = cliente;
            pedido.actualizado = new Date().toISOString();

            gpGuardarPedidos(pedidos);

            panel.hidden = true;

            gpTexto(
                document.getElementById("gp-mensaje"),
                "Los datos del pedido se actualizaron correctamente."
            );

            gpRenderLista();
        });
    
// Confirmación de eliminación.
    eliminar.addEventListener("click", () => {

        const pedido = gpLeerPedidos().find(
            p => String(p.id) === String(gpPedidoSeleccionado)
        );

        if (!pedido || gpEsFinalizado(pedido)) {

            gpTexto(
                document.getElementById("gp-mensaje"),
                "No se pueden eliminar pedidos enviados o rechazados."
            );

            gpRenderLista();
            return;
        }

        if (typeof dialogo.showModal === "function") {
            dialogo.showModal();
        } else if (confirm("¿Eliminar el pedido seleccionado?")) {
            gpEliminarSeleccionado();
        }
    });

    document.getElementById("gp-no-eliminar")
        .addEventListener("click", () => {
            dialogo.close();
        });

    document.getElementById("gp-si-eliminar")
        .addEventListener("click", () => {
            dialogo.close();
            gpEliminarSeleccionado();
        });

    // Eliminar definitivamente.
    function gpEliminarSeleccionado() {

        const pedidos = gpLeerPedidos();

        const elegido = pedidos.find(
            p => String(p.id) === String(gpPedidoSeleccionado)
        );

        if (!elegido || gpEsFinalizado(elegido)) {

            gpTexto(
                document.getElementById("gp-mensaje"),
                "No se pueden eliminar pedidos enviados o rechazados."
            );

            gpRenderLista();
            return;
        }

        const restantes = pedidos.filter(
            p => String(p.id) !== String(gpPedidoSeleccionado)
        );

        if (restantes.length === pedidos.length) return;

        gpGuardarPedidos(restantes);

        gpPedidoSeleccionado = null;
        panel.hidden = true;

        gpTexto(
            document.getElementById("gp-mensaje"),
            "Pedido eliminado correctamente."
        );

        gpRenderLista();
    }

    // Ir al procesamiento.
    procesar.addEventListener("click", () => {

        const pedido = gpLeerPedidos().find(
            p => String(p.id) === String(gpPedidoSeleccionado)
        );

        if (!pedido || gpEsFinalizado(pedido)) {

            gpTexto(
                document.getElementById("gp-mensaje"),
                "Selecciona un pedido pendiente de procesamiento."
            );

            gpRenderLista();
            return;
        }

        sessionStorage.setItem(
            "pedidoSeleccionadoProcesamiento",
            gpPedidoSeleccionado
        );

        window.location.hash = "procesamiento-de-pedido";
    });

    gpRenderLista();
}

    



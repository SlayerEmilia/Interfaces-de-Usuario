
// ========================================
// SUPERGATO
// INTEGRANTE 4 · RIU 5 Y RIU 7
// PEDIDOS INGRESADOS Y PROCESAMIENTO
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

function gpEsFinalizado(pedido) {

    const estado = String(pedido?.estado || "")
        .trim()
        .toLocaleLowerCase("es-CL");

    return estado === "enviado" ||
           estado === "rechazado";
}

// Validación RUN chileno.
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

// Validación teléfono chileno.
function gpValidarTelefono(telefono) {

    const limpio = String(telefono || "")
        .replace(/[\s().-]/g, "");

    return /^(?:\+?56)?9\d{8}$/.test(limpio);
}

// ========================================
// 2. CARGA DE INTERFACES
// ========================================

function cargarVistaPedidosIngresados(contenedor) {

    fetch("pedidos-ingresados.html")
        .then(respuesta => {

            if (!respuesta.ok) {
                throw new Error(
                    "No se pudo cargar pedidos-ingresados.html"
                );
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
                throw new Error(
                    "No se pudo cargar procesamiento.html"
                );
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

    const procesar = document.getElementById(
        "gp-ir-procesamiento"
    );

    const panel = document.getElementById("gp-panel-edicion");

    const dialogo = document.getElementById(
        "gp-confirmar-eliminar"
    );

    // ------------------------------------
    // SELECCIONAR UN PEDIDO
    // ------------------------------------

    function seleccionar(id) {

        gpPedidoSeleccionado = id;

        const pedido = gpLeerPedidos().find(
            p => String(p.id) === String(id)
        );

        const bloqueado =
            !pedido || gpEsFinalizado(pedido);

        editar.disabled = bloqueado;
        eliminar.disabled = bloqueado;
        procesar.disabled = bloqueado;

        gpRenderLista();
    }

    // ------------------------------------
    // MOSTRAR LISTA
    // ------------------------------------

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

        const tbody = document.getElementById(
            "gp-lista-pedidos"
        );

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

    // ------------------------------------
    // BUSCAR Y FILTRAR
    // ------------------------------------

    buscar.addEventListener("input", gpRenderLista);
    filtro.addEventListener("change", gpRenderLista);

    // ------------------------------------
    // EDITAR PEDIDO
    // ------------------------------------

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

    // ------------------------------------
    // GUARDAR EDICIÓN
    // ------------------------------------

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

                alert(
                    "Revisa el nombre y la dirección del cliente."
                );

                return;
            }

            if (!gpValidarRun(cliente.run)) {

                alert(
                    "El RUN ingresado no es válido. Revisa el dígito verificador."
                );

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

    // ------------------------------------
    // ELIMINAR PEDIDO
    // ------------------------------------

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

        } else if (
            confirm("¿Eliminar el pedido seleccionado?")
        ) {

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

    // ------------------------------------
    // IR A PROCESAMIENTO
    // ------------------------------------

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

// ========================================
// 4. RIU 7: PROCESAMIENTO DE PEDIDOS
// UN SOLO VISTO BUENO
// ========================================

function gpInicializarProcesamiento() {

    const selector = document.getElementById(
        "gp-pedido-proceso"
    );

    const panel = document.getElementById(
        "gp-etapa-validacion"
    );

    const resumen = document.getElementById(
        "gp-resumen-proceso"
    );

    const vistoBueno = document.getElementById(
        "gp-visto-bueno"
    );

    const destino = document.getElementById(
        "gp-destino"
    );

    const botonVolver = document.getElementById(
        "gp-volver-listado"
    );

    const botonAceptar = document.getElementById(
        "gp-aceptar-proceso"
    );

    const mensaje = document.getElementById(
        "gp-mensaje-proceso"
    );

    const indicador = document.getElementById(
        "gp-etapa-indicador"
    );

    const paso1 = document.getElementById("gp-paso-1");
    const paso2 = document.getElementById("gp-paso-2");

    let pedidoActual = null;

    // ------------------------------------
    // LEER EL VISTO BUENO ANTERIOR
    // ------------------------------------

    function obtenerVistoBueno(pedido) {

        if (pedido.vistoBueno) {

            if (pedido.vistoBueno === "Aprobado") {
                return "Si";
            }

            if (pedido.vistoBueno === "Rechazado") {
                return "No";
            }

            return pedido.vistoBueno;
        }

        // Compatibilidad con pedidos antiguos.
        const antiguos = pedido.vistosBuenos || {};

        const administracion = antiguos.administracion;
        const stock = antiguos.stock;

        if (
            administracion &&
            administracion === stock
        ) {

            if (administracion === "Aprobado") return "Si";

            if (administracion === "Rechazado") return "No";

            if (
                ["Si", "No", "Pendiente"].includes(administracion)
            ) {
                return administracion;
            }
        }

        return "";
    }

    // ------------------------------------
    // MOSTRAR RESUMEN
    // ------------------------------------

    function actualizarInterfaz() {

        if (!pedidoActual) {

            panel.hidden = true;

            resumen.textContent =
                "Selecciona un pedido para ver su detalle.";

            indicador.textContent = "PASO 1 DE 2";

            paso1.className = "gp-paso activo";
            paso2.className = "gp-paso";

            botonAceptar.disabled = true;

            return;
        }

        const cliente = pedidoActual.cliente || {};

        const articulos = Array.isArray(pedidoActual.items)
            ? pedidoActual.items
            : Array.isArray(pedidoActual.productos)
                ? pedidoActual.productos
                : Array.isArray(pedidoActual.detalles)
                    ? pedidoActual.detalles
                    : [];

        resumen.textContent =
            `${pedidoActual.id} · ` +
            `${cliente.nombre || "Cliente"} · ` +
            `${articulos.length} producto(s) · ` +
            `Total ${gpFormato(pedidoActual.total)} · ` +
            `Estado: ${pedidoActual.estado || "Ingresado"}`;

        // Cargar el único visto bueno.
        vistoBueno.value = obtenerVistoBueno(pedidoActual);

        // Recuperar el destino.
        destino.value = pedidoActual.destino || "";

        // Habilitar destino solo cuando exista
        // una opción seleccionada en Visto Bueno.
        destino.disabled = vistoBueno.value === "";

        // Aceptar requiere ambos campos.
        botonAceptar.disabled =
            !vistoBueno.value || !destino.value;

        panel.hidden = false;

        indicador.textContent = "PASO 2 DE 2";

        paso1.className = "gp-paso completado";
        paso2.className = "gp-paso activo";
    }

    // ------------------------------------
    // CARGAR PEDIDOS PENDIENTES
    // ------------------------------------

    function recargarSelector() {

        const pedidos = gpLeerPedidos();

        const seleccionAnterior = selector.value;

        selector.innerHTML = `
            <option value="">
                Selecciona un pedido pendiente
            </option>
        `;

        pedidos
            .filter(p => !gpEsFinalizado(p))
            .forEach(pedido => {

                const opcion = document.createElement("option");

                opcion.value = pedido.id;

                opcion.textContent =
                    `${pedido.id} · ` +
                    `${(pedido.cliente || {}).nombre || "Cliente"} · ` +
                    `${pedido.estado || "Ingresado"}`;

                selector.appendChild(opcion);
            });

        const guardado = sessionStorage.getItem(
            "pedidoSeleccionadoProcesamiento"
        );

        const preferido = guardado || seleccionAnterior;

        const existe = pedidos.find(p =>
            String(p.id) === String(preferido) &&
            !gpEsFinalizado(p)
        );

        selector.value = existe
            ? String(existe.id)
            : "";

        sessionStorage.removeItem(
            "pedidoSeleccionadoProcesamiento"
        );

        cargarPedido();
    }

    // ------------------------------------
    // CARGAR PEDIDO SELECCIONADO
    // ------------------------------------

    function cargarPedido() {

        pedidoActual = gpLeerPedidos().find(p =>
            String(p.id) === String(selector.value) &&
            !gpEsFinalizado(p)
        ) || null;

        mensaje.textContent = "";

        if (!pedidoActual) {

            vistoBueno.value = "";
            destino.value = "";
            destino.disabled = true;
        }

        actualizarInterfaz();
    }

    // ------------------------------------
    // GUARDAR PEDIDO
    // ------------------------------------

    function persistir() {

        if (!pedidoActual) return false;

        const pedidos = gpLeerPedidos();

        const indice = pedidos.findIndex(p =>
            String(p.id) === String(pedidoActual.id)
        );

        if (
            indice === -1 ||
            gpEsFinalizado(pedidos[indice])
        ) {
            return false;
        }

        pedidos[indice] = pedidoActual;

        gpGuardarPedidos(pedidos);

        return true;
    }

    // ------------------------------------
    // CAMBIAR VISTO BUENO
    // ------------------------------------

    vistoBueno.addEventListener("change", () => {

        destino.disabled = vistoBueno.value === "";

        if (!vistoBueno.value) {
            destino.value = "";
        }

        botonAceptar.disabled =
            !vistoBueno.value || !destino.value;

        mensaje.textContent = "";
    });

    // ------------------------------------
    // CAMBIAR DESTINO
    // ------------------------------------

    destino.addEventListener("change", () => {

        botonAceptar.disabled =
            !vistoBueno.value || !destino.value;

        mensaje.textContent = "";
    });

    // ------------------------------------
    // VOLVER
    // ------------------------------------

    botonVolver.addEventListener("click", () => {

        selector.value = "";

        pedidoActual = null;

        vistoBueno.value = "";
        destino.value = "";

        destino.disabled = true;

        mensaje.textContent = "";

        actualizarInterfaz();
    });

    // ------------------------------------
    // ACEPTAR
    // ------------------------------------

    botonAceptar.addEventListener("click", () => {

        if (!pedidoActual) return;

        if (
            !vistoBueno.value ||
            !destino.value
        ) {

            mensaje.textContent =
                "Debes completar el Visto Bueno y el destino.";

            return;
        }

        if (
            !["Si", "No", "Pendiente"].includes(vistoBueno.value)
        ) {

            mensaje.textContent =
                "Selecciona un Visto Bueno válido.";

            return;
        }

        if (
            !["Producción", "Bodega"].includes(destino.value)
        ) {

            mensaje.textContent =
                "Selecciona un destino válido.";

            return;
        }

        // Guardar un único Visto Bueno.
        pedidoActual.vistoBueno = vistoBueno.value;

        // Eliminar el sistema anterior de dos aprobaciones.
        delete pedidoActual.vistosBuenos;

        // Guardar destino.
        pedidoActual.destino = destino.value;

        // Actualizar estado.
        if (vistoBueno.value === "Si") {

            pedidoActual.estado = "Enviado";

            pedidoActual.fechaEnvio =
                new Date().toISOString();

        } else if (vistoBueno.value === "No") {

            pedidoActual.estado = "Rechazado";

        } else {

            pedidoActual.estado = "Ingresado";
        }

        if (!persistir()) {

            mensaje.textContent =
                "No se pudo guardar el pedido. Actualiza la página.";

            return;
        }

        let resultado;

        if (vistoBueno.value === "Si") {

            resultado =
                `Pedido enviado correctamente a ${destino.value}.`;

        } else if (vistoBueno.value === "No") {

            resultado =
                "Pedido rechazado correctamente.";

        } else {

            resultado =
                "Visto Bueno pendiente guardado correctamente.";
        }

        // Actualizar listado.
        recargarSelector();

        // Mostrar resultado incluso si el pedido
        // desaparece de la lista por quedar finalizado.
        mensaje.textContent = resultado;
    });

    // ------------------------------------
    // INICIO
    // ------------------------------------

    recargarSelector();
}


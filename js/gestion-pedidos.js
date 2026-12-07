
/* =========================================
   SUPERGATO
   INTEGRANTE 4
   PEDIDOS INGRESADOS Y PROCESAMIENTO
========================================= */

const GP_CLAVE_PEDIDOS = "pedidosSupergato";

let gpPedidoSeleccionado = null;

// =========================================
// 1. FUNCIONES GENERALES
// =========================================

function gpLeerPedidos() {
    try {
        const datos = JSON.parse(
            localStorage.getItem(GP_CLAVE_PEDIDOS) || "[]"
        );

        return Array.isArray(datos) ? datos : [];
    } catch (error) {
        console.error("Error leyendo pedidos:", error);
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

function gpFinalizado(pedido) {
    return ["Enviado", "Rechazado"].includes(
        String(pedido.estado || "").trim()
    );
}

// =========================================
// 2. CARGAR PÁGINAS
// =========================================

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
            console.error(error);
            contenedor.textContent =
                "Error al cargar los pedidos ingresados.";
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
            console.error(error);
            contenedor.textContent =
                "Error al cargar el procesamiento de pedidos.";
        });
}

// =========================================
// 3. PEDIDOS INGRESADOS
// =========================================

function gpInicializarIngresados() {

    const buscar = document.getElementById("gp-buscar");
    const filtro = document.getElementById("gp-filtro-estado");
    const tabla = document.getElementById("gp-lista-pedidos");

    const editar = document.getElementById("gp-editar");
    const eliminar = document.getElementById("gp-eliminar");
    const procesar = document.getElementById("gp-ir-procesamiento");

    const formulario = document.getElementById("gp-form-edicion");
    const panel = document.getElementById("gp-panel-edicion");

    const dialogo = document.getElementById("gp-confirmar-eliminar");

    if (!buscar || !filtro || !tabla || !formulario || !dialogo) {
        console.error("No se encontraron los elementos de pedidos ingresados.");
        return;
    }

    function actualizarBotones() {

        const pedido = gpLeerPedidos().find(
            p => String(p.id) === String(gpPedidoSeleccionado)
        );

        const deshabilitado = !pedido || gpFinalizado(pedido);

        editar.disabled = deshabilitado;
        eliminar.disabled = deshabilitado;
        procesar.disabled = deshabilitado;
    }

    function renderizar() {

        const pedidos = gpLeerPedidos();

        const termino = buscar.value.toLowerCase().trim();
        const estado = filtro.value;

        const filtrados = pedidos.filter(p => {

            const cliente = p.cliente || {};

            const coincide =
                String(p.id).toLowerCase().includes(termino) ||
                String(cliente.nombre || "").toLowerCase().includes(termino) ||
                String(cliente.run || "").toLowerCase().includes(termino);

            return coincide && (!estado || p.estado === estado);
        });

        const contador = document.getElementById("gp-total-pedidos");

        if (contador) {
            contador.textContent = pedidos.length;
        }

        tabla.innerHTML = "";

        if (filtrados.length === 0) {

            const fila = document.createElement("tr");
            const celda = document.createElement("td");

            celda.colSpan = 6;
            celda.textContent = "No hay pedidos disponibles.";

            fila.appendChild(celda);
            tabla.appendChild(fila);

            actualizarBotones();
            return;
        }

        filtrados.forEach(pedido => {

            const fila = document.createElement("tr");

            if (String(pedido.id) === String(gpPedidoSeleccionado)) {
                fila.classList.add("seleccionado");
            }

            const radioCelda = document.createElement("td");
            const radio = document.createElement("input");

            radio.type = "radio";
            radio.name = "gp-pedido-unico";
            radio.checked =
                String(pedido.id) === String(gpPedidoSeleccionado);

            radio.addEventListener("change", () => {
                gpPedidoSeleccionado = pedido.id;
                renderizar();
            });

            radioCelda.appendChild(radio);
            fila.appendChild(radioCelda);

            const cliente = pedido.cliente || {};

            const valores = [
                pedido.id,
                cliente.nombre || "Sin nombre",
                pedido.fecha
                    ? new Date(pedido.fecha).toLocaleDateString("es-CL")
                    : "—",
                gpFormato(pedido.total)
            ];

            valores.forEach(valor => {

                const celda = document.createElement("td");
                celda.textContent = valor;
                fila.appendChild(celda);
            });

            const estadoCelda = document.createElement("td");
            const etiqueta = document.createElement("span");

            etiqueta.className = "gp-estado";
            etiqueta.textContent = pedido.estado || "Ingresado";

            estadoCelda.appendChild(etiqueta);
            fila.appendChild(estadoCelda);

            fila.addEventListener("click", evento => {

                if (evento.target !== radio) {
                    gpPedidoSeleccionado = pedido.id;
                    renderizar();
                }
            });

            tabla.appendChild(fila);
        });

        actualizarBotones();
    }

    buscar.addEventListener("input", renderizar);
    filtro.addEventListener("change", renderizar);

    // EDITAR
    editar.addEventListener("click", () => {

        const pedido = gpLeerPedidos().find(
            p => String(p.id) === String(gpPedidoSeleccionado)
        );

        if (!pedido || gpFinalizado(pedido)) return;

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

    document.getElementById("gp-cancelar-edicion")
        .addEventListener("click", () => {
            panel.hidden = true;
        });

    formulario.addEventListener("submit", evento => {

        evento.preventDefault();

        const pedidos = gpLeerPedidos();

        const pedido = pedidos.find(
            p => String(p.id) === String(gpPedidoSeleccionado)
        );

        if (!pedido || gpFinalizado(pedido)) return;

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

        if (cliente.nombre.length < 3 ||
            cliente.direccion.length < 5) {
            alert("Revisa el nombre y la dirección.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cliente.correo)) {
            alert("Ingresa un correo válido.");
            return;
        }

        pedido.cliente = cliente;

        gpGuardarPedidos(pedidos);

        panel.hidden = true;

        document.getElementById("gp-mensaje").textContent =
            "Pedido actualizado correctamente.";

        renderizar();
    });

    // ELIMINAR
    eliminar.addEventListener("click", () => {

        const pedido = gpLeerPedidos().find(
            p => String(p.id) === String(gpPedidoSeleccionado)
        );

        if (!pedido || gpFinalizado(pedido)) return;

        dialogo.showModal();
    });

    document.getElementById("gp-no-eliminar")
        .addEventListener("click", () => {
            dialogo.close();
        });

    document.getElementById("gp-si-eliminar")
        .addEventListener("click", () => {

            const pedidos = gpLeerPedidos();

            const restantes = pedidos.filter(
                p => String(p.id) !== String(gpPedidoSeleccionado)
            );

            gpGuardarPedidos(restantes);

            gpPedidoSeleccionado = null;

            dialogo.close();
            panel.hidden = true;

            document.getElementById("gp-mensaje").textContent =
                "Pedido eliminado correctamente.";

            renderizar();
        });

    // IR A PROCESAMIENTO
    procesar.addEventListener("click", () => {

        const pedido = gpLeerPedidos().find(
            p => String(p.id) === String(gpPedidoSeleccionado)
        );

        if (!pedido || gpFinalizado(pedido)) return;

        sessionStorage.setItem(
            "pedidoSeleccionadoProcesamiento",
            String(pedido.id)
        );

        window.location.hash = "procesamiento-de-pedido";
    });

    renderizar();
}

// =========================================
// 4. PROCESAMIENTO DE PEDIDOS
// UN SOLO VISTO BUENO
// =========================================

function gpInicializarProcesamiento() {

    const selector = document.getElementById("gp-pedido-proceso");
    const panel = document.getElementById("gp-etapa-validacion");
    const resumen = document.getElementById("gp-resumen-proceso");

    const vistoBueno = document.getElementById("gp-visto-bueno");
    const destino = document.getElementById("gp-destino");

    const botonVolver = document.getElementById("gp-volver-listado");
    const botonAceptar = document.getElementById("gp-aceptar-proceso");

    const mensaje = document.getElementById("gp-mensaje-proceso");
    const indicador = document.getElementById("gp-etapa-indicador");

    const paso1 = document.getElementById("gp-paso-1");
    const paso2 = document.getElementById("gp-paso-2");

    if (
        !selector || !panel || !resumen ||
        !vistoBueno || !destino ||
        !botonVolver || !botonAceptar ||
        !mensaje || !indicador || !paso1 || !paso2
    ) {
        console.error("Faltan elementos en procesamiento.html.");
        return;
    }

    let pedidoActual = null;

    // -------------------------------------
    // CARGAR SELECTOR
    // -------------------------------------

    function cargarPedidos() {

        const pedidos = gpLeerPedidos();

        selector.innerHTML = "";

        const inicial = document.createElement("option");
        inicial.value = "";
        inicial.textContent = "Selecciona un pedido pendiente";

        selector.appendChild(inicial);

        pedidos.filter(p => !gpFinalizado(p)).forEach(pedido => {

            const opcion = document.createElement("option");

            opcion.value = String(pedido.id);

            opcion.textContent =
                `${pedido.id} · ${(pedido.cliente || {}).nombre || "Cliente"} · ${pedido.estado || "Ingresado"}`;

            selector.appendChild(opcion);
        });

        const guardado = sessionStorage.getItem(
            "pedidoSeleccionadoProcesamiento"
        );

        if (guardado && pedidos.some(p =>
            String(p.id) === guardado && !gpFinalizado(p)
        )) {
            selector.value = guardado;
        }

        sessionStorage.removeItem(
            "pedidoSeleccionadoProcesamiento"
        );

        cargarPedidoSeleccionado();
    }

    // -------------------------------------
    // MOSTRAR PEDIDO
    // -------------------------------------

    function cargarPedidoSeleccionado() {

        const id = selector.value;

        pedidoActual = gpLeerPedidos().find(p =>
            String(p.id) === String(id) && !gpFinalizado(p)
        ) || null;

        mensaje.textContent = "";

        if (!pedidoActual) {

            panel.hidden = true;

            resumen.textContent =
                "Selecciona un pedido para ver su detalle.";

            indicador.textContent = "PASO 1 DE 2";

            paso1.classList.add("activo");
            paso1.classList.remove("completado");

            paso2.classList.remove("activo");

            vistoBueno.value = "";
            destino.value = "";
            destino.disabled = true;

            botonAceptar.disabled = true;

            return;
        }

        const cliente = pedidoActual.cliente || {};

        const productos = pedidoActual.detalles ||
            pedidoActual.productos || [];

        resumen.textContent =
            `${pedidoActual.id} · ${cliente.nombre || "Cliente"} · ` +
            `${productos.length} producto(s) · ` +
            `Total ${gpFormato(pedidoActual.total)} · ` +
            `Estado: ${pedidoActual.estado || "Ingresado"}`;

        // Mostrar el visto bueno único.
        const anterior = pedidoActual.vistoBueno;

        if (anterior) {
            vistoBueno.value = anterior;
        } else {
            vistoBueno.value = "";
        }

        destino.value = pedidoActual.destino || "";

        destino.disabled = vistoBueno.value !== "Si";

        botonAceptar.disabled =
            vistoBueno.value === "Si" && !destino.value;

        if (vistoBueno.value !== "Si") {
            botonAceptar.disabled = !vistoBueno.value;
        }

        panel.hidden = false;

        indicador.textContent = "PASO 2 DE 2";

        paso1.classList.remove("activo");
        paso1.classList.add("completado");

        paso2.classList.add("activo");
    }

    // -------------------------------------
    // EVENTO DEL SELECTOR
    // -------------------------------------

    selector.addEventListener(
        "change",
        cargarPedidoSeleccionado
    );

    // -------------------------------------
    // CAMBIO DE VISTO BUENO
    // -------------------------------------

    vistoBueno.addEventListener("change", () => {

        destino.disabled = vistoBueno.value !== "Si";

        if (vistoBueno.value !== "Si") {
            destino.value = "";
        }

        botonAceptar.disabled =
            !vistoBueno.value ||
            (vistoBueno.value === "Si" && !destino.value);

        mensaje.textContent = "";
    });

    // -------------------------------------
    // CAMBIO DE DESTINO
    // -------------------------------------

    destino.addEventListener("change", () => {

        botonAceptar.disabled =
            vistoBueno.value !== "Si" || !destino.value;

        mensaje.textContent = "";
    });

    // -------------------------------------
    // VOLVER
    // -------------------------------------

    botonVolver.addEventListener("click", () => {

        selector.value = "";

        cargarPedidoSeleccionado();
    });

    // -------------------------------------
    // GUARDAR PROCESAMIENTO
    // -------------------------------------

    botonAceptar.addEventListener("click", () => {

        if (!pedidoActual) {
            mensaje.textContent = "Selecciona un pedido.";
            return;
        }

        if (!vistoBueno.value) {
            mensaje.textContent = "Selecciona el Visto Bueno.";
            return;
        }

        if (
            vistoBueno.value === "Si" &&
            !destino.value
        ) {
            mensaje.textContent = "Selecciona Producción o Bodega.";
            return;
        }

        const pedidos = gpLeerPedidos();

        const indice = pedidos.findIndex(p =>
            String(p.id) === String(pedidoActual.id)
        );

        if (indice === -1 || gpFinalizado(pedidos[indice])) {
            mensaje.textContent = "El pedido ya no está disponible.";
            return;
        }

        // Guardar solamente un Visto Bueno.
        pedidos[indice].vistoBueno = vistoBueno.value;

        // Eliminar las aprobaciones dobles anteriores.
        delete pedidos[indice].vistosBuenos;

        if (vistoBueno.value === "Si") {

            pedidos[indice].destino = destino.value;
            pedidos[indice].estado = "Enviado";
            pedidos[indice].fechaEnvio = new Date().toISOString();

        } else if (vistoBueno.value === "No") {

            pedidos[indice].destino = "";
            pedidos[indice].estado = "Rechazado";

        } else {

            pedidos[indice].destino = "";
            pedidos[indice].estado = "En revisión";
        }

        gpGuardarPedidos(pedidos);

        if (vistoBueno.value === "Si") {
            mensaje.textContent =
                "Pedido enviado correctamente a " + destino.value + ".";
        } else if (vistoBueno.value === "No") {
            mensaje.textContent =
                "El pedido fue rechazado.";
        } else {
            mensaje.textContent =
                "Visto Bueno pendiente. El pedido sigue en revisión.";
        }

        // Actualizar la lista sin perder el mensaje.
        const idAnterior = String(pedidoActual.id);

        cargarPedidos();

        if (selector.value === idAnterior) {
            cargarPedidoSeleccionado();
        }
    });

    // -------------------------------------
    // INICIALIZAR
    // -------------------------------------

    cargarPedidos();
}

// =========================================
// 5. INICIO SEGURO
// =========================================

console.log("Módulo de gestión de pedidos cargado correctamente.");


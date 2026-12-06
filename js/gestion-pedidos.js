
// ========================================
// SUPERGATO
// PEDIDOS INGRESADOS Y PROCESAMIENTO
// INTEGRANTE 4 · RIU 5 Y RIU 7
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

    } catch (error) {

        console.error("Error al leer pedidos:", error);

        return [];

    }

}


function gpGuardarPedidos(pedidos) {

    try {

        localStorage.setItem(
            GP_CLAVE_PEDIDOS,
            JSON.stringify(pedidos)
        );

        return true;

    } catch (error) {

        console.error("Error al guardar pedidos:", error);

        alert("No fue posible guardar los cambios.");

        return false;

    }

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


// Comprueba si un pedido ya terminó.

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


// Validación de teléfono chileno.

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

    if (
        !buscar || !filtro || !editar ||
        !eliminar || !procesar || !panel
    ) {

        console.error("Faltan elementos en pedidos-ingresados.html.");

        return;

    }


    // Seleccionar pedido.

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


    // Mostrar pedidos.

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

        if (!tbody) return;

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


    // Editar pedido.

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


    // Cancelar edición.

    document.getElementById("gp-cancelar-edicion")
        .addEventListener("click", () => {

            panel.hidden = true;

        });


    // Guardar edición.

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


            if (!gpGuardarPedidos(pedidos)) return;


            panel.hidden = true;

            gpTexto(
                document.getElementById("gp-mensaje"),
                "Los datos del pedido se actualizaron correctamente."
            );

            gpRenderLista();

        });


    // Eliminar pedido.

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


        if (dialogo && typeof dialogo.showModal === "function") {

            dialogo.showModal();

        } else if (confirm("¿Eliminar el pedido seleccionado?")) {

            gpEliminarSeleccionado();

        }

    });


    if (dialogo) {

        document.getElementById("gp-no-eliminar")
            .addEventListener("click", () => {

                dialogo.close();

            });


        document.getElementById("gp-si-eliminar")
            .addEventListener("click", () => {

                dialogo.close();

                gpEliminarSeleccionado();

            });

    }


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

        if (!gpGuardarPedidos(restantes)) return;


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


// ========================================
// 4. RIU 7: PROCESAMIENTO DE PEDIDOS
// ========================================

function gpInicializarProcesamiento() {

    const selector = document.getElementById("gp-pedido-proceso");

    const etapa1 = document.getElementById("gp-etapa-validacion");
    const etapa2 = document.getElementById("gp-etapa-derivacion");

    const mensaje = document.getElementById("gp-mensaje-proceso");

    const vistoBueno = document.getElementById("gp-visto-bueno");

    if (
        !selector ||
        !etapa1 ||
        !etapa2 ||
        !mensaje ||
        !vistoBueno
    ) {

        console.error("Procesamiento: faltan elementos HTML.");

        return;

    }


    let pedidoActual = null;


    // Obtener visto bueno.
    // Permite leer pedidos antiguos que tenían dos vistos buenos.

    function obtenerVistoBueno(pedido) {

        return pedido.vistoBueno ||
            pedido.vistosBuenos?.administracion ||
            "Pendiente";

    }


    // Mostrar información del pedido.

    function actualizarResumen() {

        if (!pedidoActual) {

            document.getElementById("gp-resumen-proceso").textContent =
                "Selecciona un pedido para ver su detalle.";

            etapa1.hidden = true;
            etapa2.hidden = true;

            return;

        }


        const cliente = pedidoActual.cliente || {};

        const articulos = Array.isArray(pedidoActual.productos)
            ? pedidoActual.productos
            : (pedidoActual.detalles || []);


        document.getElementById("gp-resumen-proceso").textContent =

            `${pedidoActual.id} · ${cliente.nombre || "Cliente"} · ` +
            `${articulos.length} producto(s) · ` +
            `Total ${gpFormato(pedidoActual.total)} · ` +
            `Estado: ${pedidoActual.estado || "Ingresado"}`;


        const etapa = Number(pedidoActual.etapa || 1);

        vistoBueno.value = obtenerVistoBueno(pedidoActual);

        document.getElementById("gp-destino").value =
            pedidoActual.destino || "";


        etapa1.hidden = etapa !== 1;

        etapa2.hidden = etapa !== 2;


        document.getElementById("gp-etapa-indicador").textContent =
            `ETAPA ${etapa} DE 2`;


        document.getElementById("gp-paso-1").className =
            "gp-paso " +
            (etapa === 1 ? "activo" : "completado");


        document.getElementById("gp-paso-2").className =
            "gp-paso " +
            (etapa === 2 ? "activo" : "");

    }


    // Cargar pedidos disponibles.

    function recargarSelector() {

        const pedidos = gpLeerPedidos();

        const anterior = selector.value;

        selector.innerHTML =
            '<option value="">Selecciona un pedido pendiente</option>';


        pedidos
            .filter(p => !gpEsFinalizado(p))
            .forEach(p => {

                const opcion = document.createElement("option");

                opcion.value = p.id;

                opcion.textContent =

                    `${p.id} · ${(p.cliente || {}).nombre || "Cliente"} · ` +
                    `${p.estado || "Ingresado"}`;

                selector.appendChild(opcion);

            });


        const guardado = sessionStorage.getItem(
            "pedidoSeleccionadoProcesamiento"
        );

        const preferido = guardado || anterior;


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


    // Cargar pedido seleccionado.

    function cargarPedido() {

        pedidoActual = gpLeerPedidos().find(p =>

            String(p.id) === String(selector.value) &&
            !gpEsFinalizado(p)

        ) || null;


        actualizarResumen();

    }


    // Guardar cambios.

    function persistir() {

        const pedidos = gpLeerPedidos();

        const indice = pedidos.findIndex(p =>

            String(p.id) === String(pedidoActual?.id)

        );


        if (
            indice < 0 ||
            gpEsFinalizado(pedidos[indice])
        ) {

            return false;

        }


        pedidos[indice] = pedidoActual;

        return gpGuardarPedidos(pedidos);

    }


    selector.addEventListener("change", () => {

        gpTexto(mensaje, "");

        cargarPedido();

    });


    // ====================================
    // ETAPA 1: VISTO BUENO ÚNICO
    // ====================================

    document.getElementById("gp-guardar-validacion")
        .addEventListener("click", () => {


            if (!pedidoActual) {

                gpTexto(mensaje, "Primero selecciona un pedido.");

                return;

            }


            if (gpEsFinalizado(pedidoActual)) {

                gpTexto(
                    mensaje,
                    "Este pedido ya está finalizado y no admite cambios."
                );

                recargarSelector();

                return;

            }


            const valor = vistoBueno.value;

            if (
                valor !== "Aprobado" &&
                valor !== "Rechazado"
            ) {

                gpTexto(
                    mensaje,
                    "Selecciona Aprobado o Rechazado para continuar."
                );

                return;

            }


            pedidoActual.vistoBueno = valor;

            // Eliminar el sistema anterior de dos vistos buenos.

            delete pedidoActual.vistosBuenos;


            // Si se rechaza, finalizar pedido.

            if (valor === "Rechazado") {

                pedidoActual.estado = "Rechazado";

                pedidoActual.etapa = 3;


                if (!persistir()) {

                    gpTexto(
                        mensaje,
                        "No se pudo guardar el rechazo."
                    );

                    recargarSelector();

                    return;

                }


                gpTexto(
                    mensaje,
                    "Pedido rechazado. No puede enviarse a Producción o Bodega."
                );


                recargarSelector();

                return;

            }


            // Si se aprueba, avanzar a etapa 2.

            pedidoActual.estado = "Aprobado";

            pedidoActual.etapa = 2;


            if (!persistir()) {

                gpTexto(
                    mensaje,
                    "No se pudo guardar la aprobación."
                );

                recargarSelector();

                return;

            }


            gpTexto(
                mensaje,
                "Visto bueno aprobado. Ahora puedes seleccionar el destino."
            );


            actualizarResumen();

        });


    // ====================================
    // VOLVER A LA ETAPA 1
    // ====================================

    document.getElementById("gp-volver-validacion")
        .addEventListener("click", () => {


            if (
                !pedidoActual ||
                gpEsFinalizado(pedidoActual)
            ) {

                return;

            }


            pedidoActual.etapa = 1;


            if (!persistir()) {

                gpTexto(
                    mensaje,
                    "No se pudo actualizar la etapa del pedido."
                );

                recargarSelector();

                return;

            }


            gpTexto(
                mensaje,
                "Volviste a la etapa de revisión."
            );


            actualizarResumen();

        });


    // ====================================
    // ETAPA 2: ENVÍO A DESTINO
    // ====================================

    document.getElementById("gp-enviar-destino")
        .addEventListener("click", () => {


            if (
                !pedidoActual ||
                gpEsFinalizado(pedidoActual) ||
                Number(pedidoActual.etapa) !== 2
            ) {

                gpTexto(
                    mensaje,
                    "El pedido debe tener un visto bueno aprobado antes del envío."
                );

                return;

            }


            const destino =
                document.getElementById("gp-destino").value;


            if (!["Producción", "Bodega"].includes(destino)) {

                gpTexto(
                    mensaje,
                    "Selecciona Producción o Bodega."
                );

                return;

            }


            if (
                !confirm(
                    `¿Confirmas el envío del pedido ${pedidoActual.id} a ${destino}?`
                )
            ) {

                return;

            }


            pedidoActual.destino = destino;

            pedidoActual.estado = "Enviado";

            pedidoActual.fechaEnvio = new Date().toISOString();

            pedidoActual.etapa = 3;


            if (!persistir()) {

                gpTexto(
                    mensaje,
                    "No se pudo guardar el envío. Actualiza el listado."
                );

                recargarSelector();

                return;

            }


            gpTexto(
                mensaje,
                `Pedido enviado correctamente a ${destino}.`
            );


            recargarSelector();

        });


    recargarSelector();

}

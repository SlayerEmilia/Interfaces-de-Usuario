
/* ==========================================
   SUPERGATO - MODULO DE PEDIDOS
   RESPONSABLE: INTEGRANTE 2
   ========================================== */

(() => {
    "use strict";

    const CLAVE_PRODUCTOS = "productosSupergato";
    const CLAVE_PEDIDOS = "pedidosSupergato";

    let productos = [];
    let filas = [];
    let contadorFilas = 0;

    const obtenerElemento = id => document.getElementById(id);

    // ======================================
    // LECTURA Y ALMACENAMIENTO
    // ======================================

    function leerDatos(clave) {
        try {
            const datos = JSON.parse(localStorage.getItem(clave) || "[]");
            return Array.isArray(datos) ? datos : [];
        } catch {
            return [];
        }
    }

    function guardarPedidos(pedidos) {
        localStorage.setItem(CLAVE_PEDIDOS, JSON.stringify(pedidos));
    }

    // ======================================
    // INICIAR MODULO
    // ======================================

    function iniciar() {
        const formulario = obtenerElemento("formPedido");

        if (!formulario || formulario.dataset.iniciado === "true") return;

        formulario.dataset.iniciado = "true";

        productos = leerDatos(CLAVE_PRODUCTOS)
            .filter(p => p.habilitado !== false && Number(p.stock) > 0);

        formulario.addEventListener("submit", guardarPedido);

        obtenerElemento("btnAgregarFila")?.addEventListener(
            "click",
            agregarFila
        );

        obtenerElemento("btnLimpiarPedido")?.addEventListener(
            "click",
            limpiarFormulario
        );

        for (let i = 0; i < 5; i++) {
            agregarFila();
        }

        calcularTotal();
    }

    // ======================================
    // AGREGAR FILAS
    // ======================================

    function agregarFila() {
        const tabla = obtenerElemento("filasProductos");

        if (!tabla) return;

        if (filas.length >= 10) {
            mostrarError("No puedes agregar más de 10 filas.", "detalle");
            return;
        }

        const id = ++contadorFilas;

        filas.push({
            id,
            producto: null,
            cantidad: 1
        });

        const fila = document.createElement("tr");
        fila.dataset.id = id;

        fila.innerHTML = `
            <td>
                <input
                    type="search"
                    class="pedido-busqueda"
                    placeholder="Buscar producto..."
                    aria-label="Buscar producto"
                >
                <select class="pedido-select"
                        aria-label="Resultados de productos">
                    <option value="">Seleccionar producto</option>
                </select>
            </td>

            <td class="celda-nombre">-</td>
            <td class="celda-precio">$0</td>
            <td class="celda-stock">-</td>

            <td>
                <input
                    type="number"
                    class="pedido-cantidad"
                    value="1"
                    min="1"
                    max="100"
                    step="1"
                    disabled
                    aria-label="Cantidad"
                >
            </td>

            <td class="celda-subtotal">$0</td>

            <td>
                <button type="button"
                        class="pedido-btn-eliminar">
                    Eliminar
                </button>
            </td>
        `;

        tabla.appendChild(fila);

        const busqueda = fila.querySelector(".pedido-busqueda");
        const selector = fila.querySelector(".pedido-select");
        const cantidad = fila.querySelector(".pedido-cantidad");
        const eliminar = fila.querySelector(".pedido-btn-eliminar");

        busqueda.addEventListener("input", () => {
            buscarProductos(id, busqueda.value, selector);
        });

        selector.addEventListener("change", () => {
            seleccionarProducto(id, selector.value);
        });

        cantidad.addEventListener("input", () => {
            cambiarCantidad(id, cantidad.value);
        });

        eliminar.addEventListener("click", () => {
            eliminarFila(id);
        });

        calcularTotal();
    }

    // ======================================
    // BUSCADOR DE PRODUCTOS
    // ======================================

    function buscarProductos(id, texto, selector) {
        selector.innerHTML =
            '<option value="">Seleccionar producto</option>';

        if (texto.trim().length < 3) return;

        const busqueda = texto.trim().toLowerCase();

        const resultados = productos.filter(producto =>
            String(producto.nombre || "").toLowerCase().includes(busqueda)
        );

        const seleccionados = filas
            .filter(fila => fila.producto && fila.id !== id)
            .map(fila => String(fila.producto.id));

        resultados.forEach(producto => {
            const opcion = document.createElement("option");

            opcion.value = producto.id;

            opcion.textContent =
                `${producto.nombre} - $${formatearPrecio(producto.precio)} - Stock: ${producto.stock}`;

            if (seleccionados.includes(String(producto.id))) {
                opcion.disabled = true;
                opcion.textContent += " (Ya agregado)";
            }

            selector.appendChild(opcion);
        });

        if (resultados.length === 0) {
            const opcion = document.createElement("option");
            opcion.value = "";
            opcion.textContent = "No se encontraron productos";
            opcion.disabled = true;
            selector.appendChild(opcion);
        }
    }

    // ======================================
    // SELECCIONAR PRODUCTO
    // ======================================

    function seleccionarProducto(id, productoId) {
        const fila = filas.find(f => f.id === id);
        const elemento = document.querySelector(`tr[data-id="${id}"]`);

        if (!fila || !elemento) return;

        const producto = productos.find(
            p => String(p.id) === String(productoId)
        );

        if (!producto) {
            fila.producto = null;
            fila.cantidad = 1;
            actualizarFila(elemento, fila);
            calcularTotal();
            return;
        }

        const repetido = filas.some(f =>
            f.id !== id &&
            f.producto &&
            String(f.producto.id) === String(producto.id)
        );

        if (repetido) {
            mostrarError("No puedes agregar el mismo producto dos veces.", "detalle");
            return;
        }

        if (Number(producto.stock) <= 0) {
            mostrarError("El producto no tiene stock disponible.", "detalle");
            return;
        }

        fila.producto = producto;
        fila.cantidad = 1;

        mostrarError("", "detalle");
        actualizarFila(elemento, fila);
        calcularTotal();
    }

    // ======================================
    // CAMBIAR CANTIDAD
    // ======================================

    function cambiarCantidad(id, valor) {
        const fila = filas.find(f => f.id === id);
        const elemento = document.querySelector(`tr[data-id="${id}"]`);

        if (!fila || !fila.producto || !elemento) return;

        const cantidad = Number(valor);

        if (
            !Number.isSafeInteger(cantidad) ||
            cantidad < 1 ||
            cantidad > 100 ||
            cantidad > Number(fila.producto.stock)
        ) {
            mostrarError(
                `La cantidad debe estar entre 1 y ${Math.min(100, Number(fila.producto.stock))}.`,
                "detalle"
            );
            return;
        }

        fila.cantidad = cantidad;

        mostrarError("", "detalle");
        actualizarFila(elemento, fila);
        calcularTotal();
    }

    // ======================================
    // ACTUALIZAR FILA
    // ======================================

    function actualizarFila(elemento, fila) {
        const producto = fila.producto;

        elemento.querySelector(".celda-nombre").textContent =
            producto ? producto.nombre : "-";

        elemento.querySelector(".celda-precio").textContent =
            producto ? "$" + formatearPrecio(producto.precio) : "$0";

        elemento.querySelector(".celda-stock").textContent =
            producto ? producto.stock : "-";

        const cantidad = elemento.querySelector(".pedido-cantidad");

        cantidad.disabled = !producto;
        cantidad.value = fila.cantidad;
        cantidad.max = producto
            ? Math.min(100, Number(producto.stock))
            : 1;

        elemento.querySelector(".celda-subtotal").textContent =
            producto
                ? "$" + formatearPrecio(
                    Number(producto.precio) * fila.cantidad
                )
                : "$0";
    }

    // ======================================
    // ELIMINAR FILAS
    // ======================================

    function eliminarFila(id) {
        if (filas.length <= 1) {
            mostrarError("El pedido debe mantener al menos una fila.", "detalle");
            return;
        }

        filas = filas.filter(f => f.id !== id);

        const elemento = document.querySelector(`tr[data-id="${id}"]`);

        if (elemento) elemento.remove();

        mostrarError("", "detalle");
        calcularTotal();
    }

    // ======================================
    // CALCULOS
    // ======================================

    function calcularTotal() {
        const total = filas.reduce((suma, fila) => {
            if (!fila.producto) return suma;

            return suma +
                Number(fila.producto.precio) * fila.cantidad;
        }, 0);

        const elementoTotal = obtenerElemento("totalPedido");

        if (elementoTotal) {
            elementoTotal.value = "$" + formatearPrecio(total);
        }
    }

    function formatearPrecio(numero) {
        return Number(numero).toLocaleString("es-CL");
    }

    // ======================================
    // VALIDAR RUN CHILENO
    // ======================================

    function validarRUN(run) {
        const limpio = run
            .replace(/\./g, "")
            .replace(/-/g, "")
            .replace(/\s/g, "")
            .toUpperCase();

        if (!/^\d{7,8}[0-9K]$/.test(limpio)) {
            return false;
        }

        const cuerpo = limpio.slice(0, -1);
        const digitoIngresado = limpio.slice(-1);

        let suma = 0;
        let multiplicador = 2;

        for (let i = cuerpo.length - 1; i >= 0; i--) {
            suma += Number(cuerpo[i]) * multiplicador;
            multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
        }

        const resultado = 11 - (suma % 11);

        let digitoEsperado;

        if (resultado === 11) {
            digitoEsperado = "0";
        } else if (resultado === 10) {
            digitoEsperado = "K";
        } else {
            digitoEsperado = String(resultado);
        }

        return digitoIngresado === digitoEsperado;
    }

    // ======================================
    // VALIDAR TELEFONO
    // ======================================

    function validarTelefono(telefono) {
        let numero = telefono.replace(/[\s()+-]/g, "");

        if (numero.startsWith("56")) {
            numero = numero.substring(2);
        }

        return /^9\d{8}$/.test(numero);
    }

    // ======================================
    // VALIDAR CORREO
    // ======================================

    function validarCorreo(correo) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo);
    }

    // ======================================
    // VALIDAR CLIENTE
    // ======================================

    function validarCliente() {
        const nombre = obtenerElemento("clienteNombre").value.trim();
        const run = obtenerElemento("clienteRun").value.trim();
        const telefono = obtenerElemento("clienteTelefono").value.trim();
        const correo = obtenerElemento("clienteCorreo").value.trim();
        const direccion = obtenerElemento("clienteDireccion").value.trim();

        if (nombre.length < 3 ||
            nombre.length > 255 ||
            !/^[\p{L}\s'-]+$/u.test(nombre)) {
            return "Ingresa un nombre válido.";
        }

        if (!validarRUN(run)) {
            return "El RUN ingresado no es válido.";
        }

        if (!validarTelefono(telefono)) {
            return "Ingresa un teléfono móvil chileno válido.";
        }

        if (!validarCorreo(correo)) {
            return "Ingresa un correo electrónico válido.";
        }

        if (direccion.length < 3 || direccion.length > 255) {
            return "Ingresa una dirección válida.";
        }

        return null;
    }

    // ======================================
    // VALIDAR PRODUCTOS Y STOCK
    // ======================================

    function validarDetalle() {
        const seleccionados = filas.filter(f => f.producto);

        if (seleccionados.length === 0) {
            return "Debes agregar al menos un producto.";
        }

        const productosActuales = leerDatos(CLAVE_PRODUCTOS);

        for (const fila of seleccionados) {
            const actual = productosActuales.find(
                p => String(p.id) === String(fila.producto.id)
            );

            if (!actual || actual.habilitado === false) {
                return `El producto ${fila.producto.nombre} ya no está disponible.`;
            }

            if (
                !Number.isSafeInteger(fila.cantidad) ||
                fila.cantidad < 1 ||
                fila.cantidad > 100 ||
                fila.cantidad > Number(actual.stock)
            ) {
                return `Stock insuficiente para ${actual.nombre}.`;
            }
        }

        return null;
    }

    // ======================================
    // GUARDAR PEDIDO
    // ======================================

    function guardarPedido(evento) {
        evento.preventDefault();

        mostrarError("", "cliente");
        mostrarError("", "detalle");

        const errorCliente = validarCliente();

        if (errorCliente) {
            mostrarError(errorCliente, "cliente");
            return;
        }

        const errorDetalle = validarDetalle();

        if (errorDetalle) {
            mostrarError(errorDetalle, "detalle");
            return;
        }

        const cliente = {
            nombre: obtenerElemento("clienteNombre").value.trim(),
            run: obtenerElemento("clienteRun").value.trim(),
            telefono: obtenerElemento("clienteTelefono").value.trim(),
            correo: obtenerElemento("clienteCorreo").value.trim(),
            direccion: obtenerElemento("clienteDireccion").value.trim()
        };

        const productosActuales = leerDatos(CLAVE_PRODUCTOS);

        const items = filas
            .filter(f => f.producto)
            .map(f => {
                const actual = productosActuales.find(
                    p => String(p.id) === String(f.producto.id)
                );

                return {
                    productoId: String(actual.id),
                    nombre: actual.nombre,
                    precio: Number(actual.precio),
                    cantidad: f.cantidad,
                    subtotal: Number(actual.precio) * f.cantidad
                };
            });

        const total = items.reduce(
            (suma, item) => suma + item.subtotal,
            0
        );

        const pedido = {
            id: "PED-" + Date.now(),
            fecha: new Date().toISOString(),
            cliente,
            items,
            total,
            estado: "Ingresado"
        };

        const confirmacion = window.confirm(
            `¿Confirmas el pedido?\n\n` +
            `Cliente: ${cliente.nombre}\n` +
            `Dirección: ${cliente.direccion}\n` +
            `Productos: ${items.length}\n` +
            `Total: $${formatearPrecio(total)}`
        );

        if (!confirmacion) return;

        try {
            const pedidos = leerDatos(CLAVE_PEDIDOS);

            pedidos.push(pedido);

            guardarPedidos(pedidos);

            window.alert(
                "¡Pedido registrado correctamente!\n" +
                "Número de pedido: " + pedido.id
            );

            limpiarFormulario();

        } catch (error) {
            console.error(error);

            mostrarError(
                "No fue posible guardar el pedido. Revisa el almacenamiento.",
                "cliente"
            );
        }
    }

    // ======================================
    // MENSAJES
    // ======================================

    function mostrarError(mensaje, tipo) {
        const destino = tipo === "detalle"
            ? obtenerElemento("errorProductos")
            : obtenerElemento("mensajePedido");

        if (destino) {
            destino.textContent = mensaje;
        }
    }

    // ======================================
    // LIMPIAR FORMULARIO
    // ======================================

    function limpiarFormulario() {
        const formulario = obtenerElemento("formPedido");
        const tabla = obtenerElemento("filasProductos");

        if (!formulario || !tabla) return;

        formulario.reset();

        filas = [];
        tabla.innerHTML = "";

        for (let i = 0; i < 5; i++) {
            agregarFila();
        }

        mostrarError("", "cliente");
        mostrarError("", "detalle");

        calcularTotal();
    }

    // ======================================
    // PERMITIR QUE AUTH.JS INICIE EL MODULO
    // ======================================

    window.iniciarModuloPedidos = iniciar;

    // ======================================
    // CARGAR VISTA DE PEDIDOS
    // ======================================

    window.cargarVistaPedidos = function (contenedor) {
        fetch("pedidos.html")
            .then(respuesta => {
                if (!respuesta.ok) {
                    throw new Error("No se pudo cargar pedidos.html");
                }

                return respuesta.text();
            })
            .then(html => {
                contenedor.innerHTML = html;
                iniciar();
            })
            .catch(error => {
                console.error(error);

                contenedor.innerHTML =
                    "<p>No se pudo cargar el módulo de pedidos.</p>";
            });
    };

})();

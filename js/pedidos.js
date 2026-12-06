// ========================================
// MODULO DE PEDIDOS - INTEGRANTE 2
// Comparte pedidosSupergato con Integrante 4.
// ========================================
const CLAVE_PEDIDOS = "pedidosSupergato";
const CLAVE_PRODUCTOS_PEDIDOS = "productosSupergato";

function leerPedidos() {
    try {
        const datos = JSON.parse(localStorage.getItem(CLAVE_PEDIDOS));
        return Array.isArray(datos) ? datos : [];
    } catch {
        return [];
    }
}

function guardarPedidos(pedidos) {
    localStorage.setItem(CLAVE_PEDIDOS, JSON.stringify(pedidos));
}

function productosDisponibles() {
    try {
        const datos = JSON.parse(localStorage.getItem(CLAVE_PRODUCTOS_PEDIDOS));
        return Array.isArray(datos) ? datos.filter(p => p.habilitado !== false) : [];
    } catch {
        return [];
    }
}

function validarRun(run) {
    const limpio = run.replace(/[^0-9kK]/g, "").toUpperCase();
    if (!/^\d{7,8}[0-9K]$/.test(limpio)) return false;
    const cuerpo = limpio.slice(0, -1);
    let suma = 0;
    let factor = 2;
    for (let i = cuerpo.length - 1; i >= 0; i--) {
        suma += Number(cuerpo[i]) * factor;
        factor = factor === 7 ? 2 : factor + 1;
    }
    const resto = 11 - (suma % 11);
    const dv = resto === 11 ? "0" : resto === 10 ? "K" : String(resto);
    return dv === limpio.slice(-1);
}

function formatoCLP(valor) {
    return "$" + Number(valor || 0).toLocaleString("es-CL");
}

function inicializarFormularioPedido() {
    const formulario = document.getElementById("formPedido");
    if (!formulario || formulario.dataset.iniciado === "true") return;
    formulario.dataset.iniciado = "true";

    const cuerpo = document.getElementById("detallePedido");
    const datalist = document.getElementById("productosDisponibles");
    const modal = document.getElementById("modalPedido");
    let accionConfirmada = null;

    function cargarCatalogo() {
        if (!datalist) return;
        datalist.innerHTML = "";
        productosDisponibles().forEach(producto => {
            const opcion = document.createElement("option");
            opcion.value = producto.nombre;
            datalist.appendChild(opcion);
        });
    }

    function actualizarTotal() {
        let total = 0;
        cuerpo.querySelectorAll("tr").forEach(fila => {
            const cantidad = Number(fila.querySelector(".cantidad-producto").value) || 0;
            const precio = Number(fila.querySelector(".precio-unitario").value) || 0;
            const subtotal = cantidad * precio;
            fila.querySelector(".valor-venta").value = formatoCLP(subtotal);
            total += subtotal;
        });
        document.getElementById("total").textContent = formatoCLP(total);
    }

    function agregarFila() {
        const fila = document.createElement("tr");
        fila.innerHTML = `
            <td><input class="cantidad-producto" type="number" min="1" step="1" value="1" required aria-label="Cantidad"></td>
            <td><input class="nombre-producto" type="text" list="productosDisponibles" minlength="3" placeholder="Escribe al menos 3 letras" required aria-label="Producto"></td>
            <td><input class="precio-unitario" type="number" min="0" step="1" readonly aria-label="Valor unitario"></td>
            <td><input class="valor-venta" type="text" readonly value="$0" aria-label="Valor venta"></td>
            <td><button type="button" class="quitar-producto" aria-label="Quitar producto">✕</button></td>`;
        cuerpo.appendChild(fila);
        const entrada = fila.querySelector(".nombre-producto");
        entrada.addEventListener("input", () => {
            const termino = entrada.value.trim().toLocaleLowerCase("es-CL");
            const precio = fila.querySelector(".precio-unitario");
            precio.value = "";
            if (termino.length >= 3) {
                const encontrado = productosDisponibles().find(p => p.nombre.toLocaleLowerCase("es-CL") === termino);
                if (encontrado) precio.value = Number(encontrado.precio) || 0;
            }
            actualizarTotal();
        });
        fila.querySelector(".cantidad-producto").addEventListener("input", actualizarTotal);
        fila.querySelector(".quitar-producto").addEventListener("click", () => {
            if (cuerpo.children.length > 1) fila.remove();
            else fila.querySelectorAll("input").forEach(input => input.value = input.classList.contains("cantidad-producto") ? "1" : "");
            actualizarTotal();
        });
        actualizarTotal();
    }

    function mostrarModal(titulo, mensaje, accion) {
        document.getElementById("modalTitulo").textContent = titulo;
        document.getElementById("modalMensaje").textContent = mensaje;
        accionConfirmada = accion;
        if (typeof modal.showModal === "function") modal.showModal();
        else if (window.confirm(mensaje)) { accionConfirmada?.(); accionConfirmada = null; }
    }

    document.getElementById("agregarFila").addEventListener("click", agregarFila);
    document.getElementById("eliminarFila").addEventListener("click", () => {
        if (cuerpo.children.length > 1) cuerpo.lastElementChild.remove();
        actualizarTotal();
    });
    document.getElementById("borrar").addEventListener("click", () => {
        mostrarModal("Limpiar formulario", "¿Deseas borrar los datos ingresados?", () => {
            formulario.reset();
            cuerpo.innerHTML = "";
            agregarFila();
        });
    });
    document.getElementById("cancelarModal").addEventListener("click", () => {
        accionConfirmada = null;
        modal.close();
    });
    document.getElementById("aceptarModal").addEventListener("click", () => {
        const ejecutar = accionConfirmada;
        accionConfirmada = null;
        modal.close();
        ejecutar?.();
    });

    formulario.addEventListener("submit", evento => {
        evento.preventDefault();
        const cliente = {
            nombre: document.getElementById("nombre").value.trim(),
            run: document.getElementById("run").value.trim(),
            telefono: document.getElementById("telefono").value.trim(),
            correo: document.getElementById("correo").value.trim(),
            direccion: document.getElementById("direccion").value.trim()
        };
        if (cliente.nombre.length < 3) return alert("Ingresa el nombre completo del cliente.");
        if (!validarRun(cliente.run)) return alert("El RUN ingresado no es válido. Usa el formato 12.345.678-K.");
        if (!/^(\+?56)?9\d{8}$/.test(cliente.telefono.replace(/[\s-]/g, ""))) return alert("Ingresa un teléfono chileno válido.");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cliente.correo)) return alert("Ingresa un correo válido.");
        if (cliente.direccion.length < 5) return alert("Ingresa una dirección válida.");

        let detalles;
        try {
            detalles = [...cuerpo.querySelectorAll("tr")].map(fila => {
                const nombre = fila.querySelector(".nombre-producto").value.trim();
                const cantidad = Number(fila.querySelector(".cantidad-producto").value);
                const producto = productosDisponibles().find(p => p.nombre.toLocaleLowerCase("es-CL") === nombre.toLocaleLowerCase("es-CL"));
                if (!producto || nombre.length < 3 || !Number.isSafeInteger(cantidad) || cantidad < 1) return null;
                if (cantidad > Number(producto.stock)) throw new Error(`Stock insuficiente para ${producto.nombre}. Disponible: ${producto.stock}.`);
                return { productoId: String(producto.id), nombre: producto.nombre, cantidad, precio: Number(producto.precio), subtotal: cantidad * Number(producto.precio) };
            });
            if (detalles.some(d => d === null) || !detalles.length) return alert("Revisa los productos: selecciona un producto del catálogo y una cantidad válida.");
            let total = detalles.reduce((suma, d) => suma + d.subtotal, 0);
            const pedidos = leerPedidos();
            const pedido = {
                id: `PED-${Date.now()}`,
                fecha: new Date().toISOString(),
                cliente,
                productos: detalles,
                detalles,
                total,
                estado: "Ingresado",
                etapa: 1,
                vistosBuenos: { administracion: "Pendiente", stock: "Pendiente" },
                destino: ""
            };
            mostrarModal("Confirmar pedido", `Se registrará el pedido por ${formatoCLP(total)}. ¿Deseas continuar?`, () => {
                const actualizados = leerPedidos();
                actualizados.push(pedido);
                guardarPedidos(actualizados);
                formulario.reset();
                cuerpo.innerHTML = "";
                agregarFila();
                alert("Pedido registrado correctamente.");
            });
        } catch (error) {
            alert(error.message || "No fue posible registrar el pedido.");
        }
    });

    cargarCatalogo();
    agregarFila();
}

document.addEventListener("DOMContentLoaded", inicializarFormularioPedido);


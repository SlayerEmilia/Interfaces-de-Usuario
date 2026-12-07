
// ========================================
// MODULO DE PRODUCTOS - SUPERGATO
// Integrante 3
// ========================================

const CLAVE_PRODUCTOS = "productosSupergato";

// Obtener productos guardados
function obtenerProductos() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE_PRODUCTOS)) || [];
    } catch {
        return [];
    }
}

// Guardar productos
function guardarProductos(productos) {
    localStorage.setItem(
        CLAVE_PRODUCTOS,
        JSON.stringify(productos)
    );
}

// Referencias del formulario
let productosActuales = [];

function cargarVistaProductos(contenedor) {

    fetch("productos.html")
        .then(respuesta => {
            if (!respuesta.ok) {
                throw new Error("No se pudo cargar productos.html");
            }
            return respuesta.text();
        })
        .then(html => {
            contenedor.innerHTML = html;

            iniciarModuloProductos();
        })
        .catch(error => {
            contenedor.innerHTML =
                "<p>No se pudo cargar el módulo de productos.</p>";

            console.error(error);
        });
}  


function sincronizarEstadoPorStock(producto) {
    const stock = Number(producto.stock) || 0;

    // Si no hay stock, se deshabilita automáticamente.
    if (stock <= 0) {
        producto.habilitado = false;
        producto.deshabilitadoPorStock = true;
    }

    // Si vuelve el stock, se habilita si fue deshabilitado
    // automáticamente por falta de stock.
    else if (producto.deshabilitadoPorStock === true) {
        producto.habilitado = true;
        producto.deshabilitadoPorStock = false;
    }

    return producto;
}


// Inicializar módulo
function iniciarModuloProductos() {

    productosActuales = obtenerProductos().map(sincronizarEstadoPorStock);
guardarProductos(productosActuales);

    document.getElementById("formProducto")
        .addEventListener("submit", guardarProducto);

    document.getElementById("btnNuevoProducto")
        .addEventListener("click", nuevoProducto);

    document.getElementById("btnCancelarProducto")
        .addEventListener("click", cancelarFormulario);

    document.getElementById("buscarProducto")
        .addEventListener("input", buscarProductos);

    mostrarProductos();
}

// ========================================
// REGISTRAR PRODUCTO
// ========================================

function guardarProducto(evento) {

    evento.preventDefault();

    const id = document.getElementById("productoId").value;

    const nombre = document.getElementById("nombreProducto")
        .value.trim();

    const categoria = document.getElementById("categoriaProducto")
        .value.trim();

    const precio = Number(
        document.getElementById("precioProducto").value
    );

    const stock = Number(
        document.getElementById("stockProducto").value
    );

    const descripcion = document.getElementById("descripcionProducto")
        .value.trim();

    const error = document.getElementById("errorProducto");

    error.textContent = "";

    // Validar nombre
    if (!nombre || !categoria) {
        error.textContent = "Completa el nombre y la categoría.";
        return;
    }

    // Validar precio
    if (!Number.isSafeInteger(precio) || precio < 0) {
        error.textContent = "El precio debe ser un número entero no negativo.";
        return;
    }

    // Validar stock
    if (!Number.isSafeInteger(stock) || stock < 0) {
        error.textContent = "El stock debe ser un entero no negativo.";
        return;
    }

    // Evitar nombres repetidos
    const repetido = productosActuales.some(producto =>
        producto.nombre.toLowerCase() === nombre.toLowerCase()
        && producto.id !== id
    );

    if (repetido) {
        error.textContent = "Ya existe un producto con ese nombre.";
        return;
    }

    if (id) {

        // EDITAR PRODUCTO

        const indice = productosActuales.findIndex(
            producto => producto.id === id
        );

        if (indice === -1) {
            error.textContent = "No se encontró el producto.";
            return;
        }

        const productoAnterior = productosActuales[indice];

        productosActuales[indice] = sincronizarEstadoPorStock({
    ...productoAnterior,
    nombre,
    categoria,
    precio,
    stock,
    descripcion
});

        mostrarMensaje("Producto actualizado correctamente.");

    } else {

        // REGISTRAR PRODUCTO

        const nuevo = {
    id: Date.now().toString(),
    nombre,
    categoria,
    precio,
    stock,
    descripcion,
    habilitado: stock > 0,
    deshabilitadoPorStock: stock <= 0
};

        productosActuales.push(nuevo);

        mostrarMensaje("Producto registrado correctamente.");
    }

    guardarProductos(productosActuales);

    mostrarProductos();
    cancelarFormulario();
}

// ========================================
// MOSTRAR PRODUCTOS
// ========================================

function mostrarProductos(lista = productosActuales) {

    const cuerpo = document.getElementById("listaProductos");

    cuerpo.innerHTML = "";

    if (lista.length === 0) {

        cuerpo.innerHTML = `
            <tr>
                <td colspan="7">
                    No se encontraron productos.
                </td>
            </tr>
        `;

        actualizarResumen();
        return;
    }

    lista.forEach(producto => {

        const fila = document.createElement("tr");

        const datos = [
            producto.id,
            producto.nombre,
            producto.categoria,
            "$" + producto.precio.toLocaleString("es-CL"),
            producto.stock
        ];

        datos.forEach((dato, indice) => {

            const celda = document.createElement("td");
            celda.textContent = dato;

            if (indice === 4 && producto.stock <= 5) {
                celda.classList.add("stock-bajo");
            }

            fila.appendChild(celda);
        });

        // Estado
        const celdaEstado = document.createElement("td");

        celdaEstado.textContent = producto.habilitado
            ? "Habilitado"
            : "Deshabilitado";

        celdaEstado.className = producto.habilitado
            ? "estado-habilitado"
            : "estado-deshabilitado";

        fila.appendChild(celdaEstado);

        // Acciones
        const celdaAcciones = document.createElement("td");

        const botonEditar = document.createElement("button");
        botonEditar.textContent = "Editar";
        botonEditar.className = "btn-editar";

        botonEditar.addEventListener("click", () => {
            editarProducto(producto.id);
        });

        const botonEstado = document.createElement("button");
        botonEstado.textContent = producto.habilitado
            ? "Deshabilitar"
            : "Habilitar";

        botonEstado.className = "btn-estado";

        botonEstado.addEventListener("click", () => {
            cambiarEstado(producto.id);
        });

        const botonEliminar = document.createElement("button");
        botonEliminar.textContent = "Eliminar";
        botonEliminar.className = "btn-eliminar";

        botonEliminar.addEventListener("click", () => {
            eliminarProducto(producto.id);
        });

        celdaAcciones.append(
            botonEditar,
            botonEstado,
            botonEliminar
        );

        fila.appendChild(celdaAcciones);

        cuerpo.appendChild(fila);
    });

    actualizarResumen();
}

// ========================================
// EDITAR PRODUCTO
// ========================================

function editarProducto(id) {

    const producto = productosActuales.find(
        elemento => elemento.id === id
    );

    if (!producto) return;

    document.getElementById("productoId").value = producto.id;
    document.getElementById("nombreProducto").value = producto.nombre;
    document.getElementById("categoriaProducto").value = producto.categoria;
    document.getElementById("precioProducto").value = producto.precio;
    document.getElementById("stockProducto").value = producto.stock;
    document.getElementById("descripcionProducto").value =
        producto.descripcion || "";

    document.getElementById("tituloFormulario").textContent =
        "Editar producto";

    document.getElementById("btnGuardarProducto").textContent =
        "Guardar cambios";

    document.getElementById("formularioProducto").hidden = false;

    document.getElementById("formularioProducto")
        .scrollIntoView({ behavior: "smooth" });
}

// ========================================
// ELIMINAR PRODUCTO
// ========================================

// Revisar si un pedido utiliza un producto.
// El módulo de pedidos debe compartir esta estructura:
// pedido.productos = [{ productoId: "ID_DEL_PRODUCTO" }]
function productoUtilizadoEnPedidos(id) {

    let pedidos = [];

    try {
        pedidos = JSON.parse(
            localStorage.getItem("pedidosSupergato")
        ) || [];
    } catch {
        return true; // Ante datos inválidos, impedir eliminación.
    }

    return pedidos.some(pedido => {

        const detalles = [
            ...(Array.isArray(pedido.productos) ? pedido.productos : []),
            ...(Array.isArray(pedido.detalles) ? pedido.detalles : [])
        ];

        return detalles.some(detalle =>
            String(
                detalle.productoId ??
                detalle.productId ??
                detalle.idProducto ??
                ""
            ) === String(id)
        );
    });
}

function eliminarProducto(id) {

    if (productoUtilizadoEnPedidos(id)) {

        alert(
            "No se puede eliminar este producto porque está utilizado en un pedido."
            + " Puedes deshabilitarlo."
        );

        return;
    }

    const confirmar = confirm(
        "¿Estás seguro de eliminar este producto?"
    );

    if (!confirmar) return;

    productosActuales = productosActuales.filter(
        producto => producto.id !== id
    );

    guardarProductos(productosActuales);

    mostrarProductos();

    mostrarMensaje("Producto eliminado correctamente.");
}

// ========================================
// HABILITAR Y DESHABILITAR
// ========================================
    function cambiarEstado(id) {
    const indice = productosActuales.findIndex(
        producto => producto.id === id
    );

    if (indice === -1) return;

    const producto = productosActuales[indice];

    if (Number(producto.stock) <= 0) {
        alert("No se puede habilitar un producto sin stock.");
        return;
    }

    producto.habilitado = !producto.habilitado;
    producto.deshabilitadoPorStock = false;

    guardarProductos(productosActuales);
    mostrarProductos();

    mostrarMensaje("Estado del producto actualizado.");
}

    
    
}

// ========================================
// BUSCADOR
// ========================================

function buscarProductos() {

    const busqueda = document.getElementById("buscarProducto")
        .value.trim().toLowerCase();

    const filtrados = productosActuales.filter(producto =>

        producto.nombre.toLowerCase().includes(busqueda) ||
        producto.categoria.toLowerCase().includes(busqueda)
    );

    mostrarProductos(filtrados);
}

// ========================================
// FORMULARIO
// ========================================

function nuevoProducto() {

    cancelarFormulario();

    document.getElementById("tituloFormulario").textContent =
        "Registrar producto";

    document.getElementById("formularioProducto").hidden = false;

    document.getElementById("formularioProducto")
        .scrollIntoView({ behavior: "smooth" });

    document.getElementById("nombreProducto").focus();
}

function cancelarFormulario() {

    document.getElementById("formProducto").reset();

    document.getElementById("productoId").value = "";

    document.getElementById("formularioProducto").hidden = true;

    document.getElementById("tituloFormulario").textContent =
        "Registrar producto";

    document.getElementById("btnGuardarProducto").textContent =
        "Guardar producto";

    document.getElementById("errorProducto").textContent = "";
}

// ========================================
// RESUMEN
// ========================================

function actualizarResumen() {

    document.getElementById("totalProductos").textContent =
        productosActuales.length;

    document.getElementById("productosHabilitados").textContent =
        productosActuales.filter(p => p.habilitado).length;

    document.getElementById("productosDeshabilitados").textContent =
        productosActuales.filter(p => !p.habilitado).length;
}

// ========================================
// MENSAJES
// ========================================

function mostrarMensaje(mensaje) {

    const elemento = document.getElementById("mensajeProductos");

    elemento.textContent = mensaje;

    setTimeout(() => {
        if (elemento.isConnected) {
            elemento.textContent = "";
        }
    }, 3000);
}

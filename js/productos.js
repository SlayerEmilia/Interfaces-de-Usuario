/* RIU 6 · Productos. Conserva productosSupergato y la estructura usada por pedidos.js. */
(() => {
  "use strict";
  const KEY = "productosSupergato";
  let productos = [], seleccionado = null, accionPendiente = null;

  const $ = id => document.getElementById(id);
  const leer = key => {
    try { const x = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(x) ? x : []; }
    catch { return []; }
  };
  const guardar = () => localStorage.setItem(KEY, JSON.stringify(productos));
  const numero = p => p.numero || p.productoNumero || p.id;
  const stock = p => Number(p.stock ?? p.cantidad ?? 0);
  const valor = p => Number(p.precio ?? p.valor ?? 0);
  const usadoEnPedidos = id => leer("pedidosSupergato").some(p => {
    const detalles = [...(p.items || []), ...(p.productos || []), ...(p.detalles || [])];
    return detalles.some(d => String(d.productoId ?? d.productId ?? d.idProducto ?? d.id ?? "") === String(id));
  });
  const estado = p => (p.habilitado !== false && stock(p) > 0) ? "Habilitado" : "Deshabilitado";
  const formato = n => "$" + Number(n || 0).toLocaleString("es-CL");

  window.cargarVistaProductos = contenedor => {
    fetch("productos.html").then(r => { if (!r.ok) throw Error("No se pudo cargar productos.html"); return r.text(); })
      .then(html => { contenedor.innerHTML = html; iniciar(); })
      .catch(e => { contenedor.textContent = "No se pudo cargar Productos."; console.error(e); });
  };

  function iniciar() {
    productos = leer(KEY); seleccionado = null;
    $("formProducto").addEventListener("submit", guardarProducto);
    $("btnNuevoProducto").addEventListener("click", nuevo);
    $("btnEditarProducto").addEventListener("click", () => { if (seleccionado !== null) editar(seleccionado); });
    $("btnEliminarProducto").addEventListener("click", () => pedirConfirmacion("eliminar"));
    $("btnBorrarProducto").addEventListener("click", () => pedirConfirmacion("borrar"));
    $("btnVolverProducto").addEventListener("click", () => pedirConfirmacion("volver"));
    $("btnCancelarModalProducto").addEventListener("click", () => $("modalProducto").close());
    $("btnAceptarModalProducto").addEventListener("click", ejecutarConfirmacion);
    $("stockProducto").addEventListener("input", validarEstado);
    $("estadoProducto").addEventListener("change", validarEstado);
    render();
  }

  function siguienteNumero() {
    const max = productos.reduce((m,p) => Math.max(m, Number(String(numero(p)).replace(/\D/g,"")) || 0), 0);
    return "PROD-" + String(max + 1).padStart(4,"0");
  }

  function render() {
    const tbody = $("listaProductos"); tbody.replaceChildren();
    if (!productos.length) {
      const tr = document.createElement("tr"), td = document.createElement("td");
      td.colSpan = 6; td.textContent = "No hay productos registrados."; tr.append(td); tbody.append(tr);
    }
    productos.forEach(p => {
      const tr = document.createElement("tr");
      if (String(p.id) === String(seleccionado)) tr.classList.add("seleccionado");
      const tdSel = document.createElement("td"), check = document.createElement("input");
      check.type = "checkbox"; check.checked = String(p.id) === String(seleccionado);
      check.setAttribute("aria-label", "Seleccionar " + (p.nombre || "producto"));
      check.addEventListener("change", () => { seleccionado = check.checked ? p.id : null; render(); });
      tdSel.append(check); tr.append(tdSel);
      [numero(p), p.nombre || "", stock(p), formato(valor(p)), estado(p)].forEach(v => {
        const td = document.createElement("td"); td.textContent = v; tr.append(td);
      });
      tbody.append(tr);
    });
    $("btnEditarProducto").disabled = seleccionado === null;
    $("btnEliminarProducto").disabled = seleccionado === null;
  }

  function nuevo() {
    limpiar(); $("tituloFormulario").textContent = "Ingresar Producto";
    $("numeroProducto").value = siguienteNumero();
    $("formularioProducto").hidden = false;
    $("formularioProducto").scrollIntoView({behavior:"smooth", block:"start"});
  }

  function editar(id) {
    const p = productos.find(x => String(x.id) === String(id)); if (!p) return;
    $("productoId").value = p.id; $("numeroProducto").value = numero(p);
    $("nombreProducto").value = p.nombre || ""; $("stockProducto").value = stock(p);
    $("precioProducto").value = valor(p); $("estadoProducto").value = estado(p);
    $("tituloFormulario").textContent = "Editar Producto";
    $("formularioProducto").hidden = false;
    validarEstado();
    $("formularioProducto").scrollIntoView({behavior:"smooth", block:"start"});
  }

  function validarEstado() {
    const id = $("productoId").value, p = productos.find(x => String(x.id) === String(id));
    const enUso = !!(p && usadoEnPedidos(p.id));
    const cero = Number($("stockProducto").value) === 0;
    const selector = $("estadoProducto"), deshabilitado = selector.querySelector('option[value="Deshabilitado"]');
    if (cero) { selector.value = "Deshabilitado"; selector.disabled = true; }
    else { selector.disabled = false; deshabilitado.disabled = enUso && p.habilitado !== false; }
    if (deshabilitado.disabled && selector.value === "Deshabilitado") selector.value = "Habilitado";
    $("precioProducto").disabled = selector.value === "Deshabilitado" || enUso;
  }

  function guardarProducto(e) {
    e.preventDefault(); $("errorProducto").textContent = "";
    const id = $("productoId").value, nombre = $("nombreProducto").value.trim();
    const cantidad = Number($("stockProducto").value), precio = Number($("precioProducto").value);
    const p = productos.find(x => String(x.id) === String(id)), enUso = !!(p && usadoEnPedidos(p.id));
    const estadoElegido = $("stockProducto").value === "0" ? "Deshabilitado" : $("estadoProducto").value;
    if (!nombre) return error("Ingresa el nombre del producto.");
    if (!Number.isSafeInteger(cantidad) || cantidad < 0) return error("Cantidad debe ser entero mayor o igual a cero.");
    if (!Number.isSafeInteger(precio) || precio < 0) return error("Valor debe ser entero mayor o igual a cero.");
    if (p && enUso && precio !== valor(p)) return error("No puedes cambiar el valor: el producto está usado en pedidos o histórico.");
    if (p && enUso && p.habilitado !== false && estadoElegido === "Deshabilitado" && cantidad > 0)
      return error("No puedes deshabilitar un producto que está siendo usado en pedidos.");
    if (productos.some(x => String(x.id) !== String(id) && String(x.nombre).toLowerCase() === nombre.toLowerCase()))
      return error("Ya existe un producto con ese nombre.");

    const habilitado = cantidad > 0 && estadoElegido === "Habilitado";
    if (p) {
      Object.assign(p, {nombre, stock:cantidad, cantidad, precio, valor:precio, habilitado});
    } else {
      const nuevoId = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));
      productos.push({id:nuevoId, numero:$("numeroProducto").value, nombre, stock:cantidad, cantidad, precio, valor:precio, habilitado});
    }
    guardar(); seleccionado = null; render(); limpiar();
    $("mensajeProductos").textContent = "Producto guardado correctamente.";
  }
  function error(msg) { $("errorProducto").textContent = msg; }
  function limpiar() {
    $("formProducto").reset(); $("productoId").value = ""; $("numeroProducto").value = "";
    $("precioProducto").disabled = false; $("estadoProducto").disabled = false;
    $("estadoProducto").querySelector('option[value="Deshabilitado"]').disabled = false;
    $("formularioProducto").hidden = true; $("errorProducto").textContent = "";
  }
  function pedirConfirmacion(accion) {
    accionPendiente = accion;
    const textos = {
      borrar:["Borrar formulario","Se limpiarán los datos ingresados. ¿Deseas continuar?"],
      volver:["Volver al listado","Se perderán los cambios no guardados. ¿Deseas volver?"],
      eliminar:["Eliminar producto","¿Confirmas que deseas eliminar el producto seleccionado?"]
    };
    $("tituloModalProducto").textContent = textos[accion][0];
    $("textoModalProducto").textContent = textos[accion][1];
    $("modalProducto").showModal();
  }
  function ejecutarConfirmacion() {
    $("modalProducto").close();
    if (accionPendiente === "borrar" || accionPendiente === "volver") limpiar();
    if (accionPendiente === "eliminar") {
      const p = productos.find(x => String(x.id) === String(seleccionado));
      if (!p) return;
      if (usadoEnPedidos(p.id)) { $("mensajeProductos").textContent = "No se puede eliminar: el producto aparece en pedidos o histórico."; return; }
      productos = productos.filter(x => String(x.id) !== String(seleccionado));
      seleccionado = null; guardar(); render();
      $("mensajeProductos").textContent = "Producto eliminado correctamente.";
    }
    accionPendiente = null;
  }
})();



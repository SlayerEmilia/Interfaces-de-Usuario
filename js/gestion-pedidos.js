// ========================================
// PEDIDOS INGRESADOS Y PROCESAMIENTO
// INTEGRANTE 4 · RIU 5 y RIU 7
// Comparte pedidosSupergato con Integrante 2.
// ========================================
const GP_CLAVE_PEDIDOS = "pedidosSupergato";
let gpPedidoSeleccionado = null;

function gpLeerPedidos() {
    try { const datos = JSON.parse(localStorage.getItem(GP_CLAVE_PEDIDOS)); return Array.isArray(datos) ? datos : []; }
    catch { return []; }
}
function gpGuardarPedidos(pedidos) { localStorage.setItem(GP_CLAVE_PEDIDOS, JSON.stringify(pedidos)); }
function gpFormato(valor) { return "$" + Number(valor || 0).toLocaleString("es-CL"); }
function gpFecha(fecha) { if (!fecha) return "—"; const d = new Date(fecha); return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("es-CL"); }
function gpTexto(elemento, valor) { if (elemento) elemento.textContent = valor ?? ""; }

function cargarVistaPedidosIngresados(contenedor) {
    fetch("pedidos-ingresados.html").then(r => { if (!r.ok) throw new Error("No se pudo cargar pedidos-ingresados.html"); return r.text(); })
        .then(html => { contenedor.innerHTML = html; gpInicializarIngresados(); })
        .catch(error => { contenedor.textContent = "No se pudo cargar la gestión de pedidos."; console.error(error); });
}
function cargarVistaProcesamiento(contenedor) {
    fetch("procesamiento.html").then(r => { if (!r.ok) throw new Error("No se pudo cargar procesamiento.html"); return r.text(); })
        .then(html => { contenedor.innerHTML = html; gpInicializarProcesamiento(); })
        .catch(error => { contenedor.textContent = "No se pudo cargar el procesamiento de pedidos."; console.error(error); });
}

function gpInicializarIngresados() {
    const buscar = document.getElementById("gp-buscar");
    const filtro = document.getElementById("gp-filtro-estado");
    const editar = document.getElementById("gp-editar");
    const eliminar = document.getElementById("gp-eliminar");
    const procesar = document.getElementById("gp-ir-procesamiento");
    const panel = document.getElementById("gp-panel-edicion");
    const dialogo = document.getElementById("gp-confirmar-eliminar");

    function seleccionar(id) {
        gpPedidoSeleccionado = id;
        const existe = gpLeerPedidos().some(p => String(p.id) === String(id));
        editar.disabled = eliminar.disabled = procesar.disabled = !existe;
        gpRenderLista();
    }
    function gpRenderLista() {
        const pedidos = gpLeerPedidos();
        const termino = buscar.value.trim().toLocaleLowerCase("es-CL");
        const estado = filtro.value;
        const lista = pedidos.filter(p => {
            const cliente = p.cliente || {};
            const coincide = [p.id, cliente.nombre, cliente.run].some(v => String(v || "").toLocaleLowerCase("es-CL").includes(termino));
            return coincide && (!estado || p.estado === estado);
        });
        gpTexto(document.getElementById("gp-total-pedidos"), pedidos.length);
        const tbody = document.getElementById("gp-lista-pedidos");
        tbody.innerHTML = "";
        if (!lista.length) {
            const tr = document.createElement("tr"); const td = document.createElement("td"); td.colSpan = 6; td.textContent = pedidos.length ? "No hay pedidos que coincidan con la búsqueda." : "Todavía no hay pedidos registrados."; tr.appendChild(td); tbody.appendChild(tr);
        }
        lista.forEach(p => {
            const tr = document.createElement("tr");
            if (String(p.id) === String(gpPedidoSeleccionado)) tr.classList.add("seleccionado");
            const radioTd = document.createElement("td"); const radio = document.createElement("input"); radio.type = "radio"; radio.name = "gp-pedido-unico"; radio.checked = String(p.id) === String(gpPedidoSeleccionado); radio.setAttribute("aria-label", `Seleccionar pedido ${p.id}`); radio.addEventListener("change", () => seleccionar(p.id)); radioTd.appendChild(radio);
            const cliente = p.cliente || {};
            [p.id, cliente.nombre || "Cliente sin nombre", gpFecha(p.fecha), gpFormato(p.total)].forEach(valor => { const td = document.createElement("td"); td.textContent = valor; tr.appendChild(td); });
            const estadoTd = document.createElement("td"); const badge = document.createElement("span"); badge.className = "gp-estado " + String(p.estado || "").toLowerCase().replaceAll(" ", "-"); badge.textContent = p.estado || "Ingresado"; estadoTd.appendChild(badge);
            tr.insertBefore(radioTd, tr.firstChild); tr.appendChild(estadoTd);
            tr.addEventListener("click", evento => { if (evento.target !== radio) { radio.checked = true; seleccionar(p.id); } });
            tbody.appendChild(tr);
        });
        const seleccionadoExiste = pedidos.some(p => String(p.id) === String(gpPedidoSeleccionado));
        editar.disabled = eliminar.disabled = procesar.disabled = !seleccionadoExiste;
    }

    buscar.addEventListener("input", gpRenderLista); filtro.addEventListener("change", gpRenderLista);
    editar.addEventListener("click", () => {
        const pedido = gpLeerPedidos().find(p => String(p.id) === String(gpPedidoSeleccionado)); if (!pedido) return;
        const c = pedido.cliente || {};
        document.getElementById("gp-edit-nombre").value = c.nombre || ""; document.getElementById("gp-edit-run").value = c.run || ""; document.getElementById("gp-edit-telefono").value = c.telefono || ""; document.getElementById("gp-edit-correo").value = c.correo || ""; document.getElementById("gp-edit-direccion").value = c.direccion || ""; panel.hidden = false; panel.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    document.getElementById("gp-cancelar-edicion").addEventListener("click", () => { panel.hidden = true; });
    document.getElementById("gp-form-edicion").addEventListener("submit", evento => {
        evento.preventDefault(); const pedidos = gpLeerPedidos(); const pedido = pedidos.find(p => String(p.id) === String(gpPedidoSeleccionado)); if (!pedido) return;
        const cliente = { nombre: document.getElementById("gp-edit-nombre").value.trim(), run: document.getElementById("gp-edit-run").value.trim(), telefono: document.getElementById("gp-edit-telefono").value.trim(), correo: document.getElementById("gp-edit-correo").value.trim(), direccion: document.getElementById("gp-edit-direccion").value.trim() };
        if (cliente.nombre.length < 3 || cliente.direccion.length < 5 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cliente.correo)) { alert("Revisa el nombre, correo y dirección del cliente."); return; }
        pedido.cliente = cliente; pedido.actualizado = new Date().toISOString(); gpGuardarPedidos(pedidos); panel.hidden = true; gpTexto(document.getElementById("gp-mensaje"), "Los datos del pedido se actualizaron correctamente."); gpRenderLista();
    });
    eliminar.addEventListener("click", () => { if (dialogo.showModal) dialogo.showModal(); else if (confirm("¿Eliminar el pedido seleccionado?")) gpEliminarSeleccionado(); });
    document.getElementById("gp-no-eliminar").addEventListener("click", () => dialogo.close());
    document.getElementById("gp-si-eliminar").addEventListener("click", () => { dialogo.close(); gpEliminarSeleccionado(); });
    function gpEliminarSeleccionado() { const pedidos = gpLeerPedidos(); const restantes = pedidos.filter(p => String(p.id) !== String(gpPedidoSeleccionado)); if (restantes.length === pedidos.length) return; gpGuardarPedidos(restantes); gpPedidoSeleccionado = null; panel.hidden = true; gpTexto(document.getElementById("gp-mensaje"), "Pedido eliminado correctamente."); gpRenderLista(); }
    procesar.addEventListener("click", () => { sessionStorage.setItem("pedidoSeleccionadoProcesamiento", gpPedidoSeleccionado); window.location.hash = "procesamiento-de-pedido"; });
    gpRenderLista();
}

function gpInicializarProcesamiento() {
    const selector = document.getElementById("gp-pedido-proceso");
    const etapa1 = document.getElementById("gp-etapa-validacion"); const etapa2 = document.getElementById("gp-etapa-derivacion");
    let pedidoActual = null;
    function actualizarResumen() {
        const p = pedidoActual; const resumen = document.getElementById("gp-resumen-proceso");
        if (!p) { resumen.textContent = "Selecciona un pedido para ver su detalle."; etapa1.hidden = etapa2.hidden = true; return; }
        const cliente = p.cliente || {}; const articulos = Array.isArray(p.productos) ? p.productos : (p.detalles || []);
        resumen.textContent = `${p.id} · ${cliente.nombre || "Cliente"} · ${articulos.length} producto(s) · Total ${gpFormato(p.total)} · Estado: ${p.estado || "Ingresado"}`;
        const vb = p.vistosBuenos || { administracion: "Pendiente", stock: "Pendiente" };
        document.getElementById("gp-vb-administracion").value = vb.administracion || "Pendiente"; document.getElementById("gp-vb-stock").value = vb.stock || "Pendiente"; document.getElementById("gp-destino").value = p.destino || "";
        const etapa = Number(p.etapa || 1); etapa1.hidden = etapa !== 1; etapa2.hidden = etapa !== 2;
        document.getElementById("gp-etapa-indicador").textContent = `ETAPA ${etapa} DE 2`;
        document.getElementById("gp-paso-1").className = "gp-paso " + (etapa === 1 ? "activo" : "completado"); document.getElementById("gp-paso-2").className = "gp-paso " + (etapa === 2 ? "activo" : "");
    }
    function recargarSelector() {
        const pedidos = gpLeerPedidos(); selector.innerHTML = "<option value=\"\">Selecciona un pedido pendiente</option>";
        pedidos.filter(p => !["Enviado", "Rechazado"].includes(p.estado)).forEach(p => { const o = document.createElement("option"); o.value = p.id; o.textContent = `${p.id} · ${(p.cliente || {}).nombre || "Cliente"} · ${p.estado || "Ingresado"}`; selector.appendChild(o); });
        const guardado = sessionStorage.getItem("pedidoSeleccionadoProcesamiento"); if (guardado && pedidos.some(p => String(p.id) === String(guardado))) selector.value = guardado; sessionStorage.removeItem("pedidoSeleccionadoProcesamiento");
        cargarPedido();
    }
    function cargarPedido() { pedidoActual = gpLeerPedidos().find(p => String(p.id) === String(selector.value)) || null; actualizarResumen(); }
    function persistir() { const pedidos = gpLeerPedidos(); const i = pedidos.findIndex(p => String(p.id) === String(pedidoActual?.id)); if (i < 0) return false; pedidos[i] = pedidoActual; gpGuardarPedidos(pedidos); return true; }
    selector.addEventListener("change", cargarPedido);
    document.getElementById("gp-guardar-validacion").addEventListener("click", () => {
        if (!pedidoActual) return;
        pedidoActual.vistosBuenos = { administracion: document.getElementById("gp-vb-administracion").value, stock: document.getElementById("gp-vb-stock").value };
        if (Object.values(pedidoActual.vistosBuenos).includes("Rechazado")) { pedidoActual.estado = "Rechazado"; persistir(); gpTexto(document.getElementById("gp-mensaje-proceso"), "El pedido fue rechazado. No puede enviarse a Producción o Bodega."); recargarSelector(); return; }
        if (Object.values(pedidoActual.vistosBuenos).some(v => v !== "Aprobado")) { gpTexto(document.getElementById("gp-mensaje-proceso"), "Para avanzar, ambos vistos buenos deben estar aprobados."); return; }
        pedidoActual.estado = "Aprobado"; pedidoActual.etapa = 2; persistir(); gpTexto(document.getElementById("gp-mensaje-proceso"), "Validación aprobada. Continúa con la etapa 2."); actualizarResumen();
    });
    document.getElementById("gp-volver-validacion").addEventListener("click", () => { if (!pedidoActual) return; pedidoActual.etapa = 1; persistir(); actualizarResumen(); });
    document.getElementById("gp-enviar-destino").addEventListener("click", () => {
        if (!pedidoActual || pedidoActual.etapa !== 2) return;
        const destino = document.getElementById("gp-destino").value; if (!destino) { gpTexto(document.getElementById("gp-mensaje-proceso"), "Selecciona Producción o Bodega."); return; }
        if (!confirm(`¿Confirmas el envío del pedido ${pedidoActual.id} a ${destino}?`)) return;
        pedidoActual.destino = destino; pedidoActual.estado = "Enviado"; pedidoActual.fechaEnvio = new Date().toISOString(); pedidoActual.etapa = 3; persistir(); gpTexto(document.getElementById("gp-mensaje-proceso"), `Pedido enviado correctamente a ${destino}.`); recargarSelector();
    });
    recargarSelector();
}

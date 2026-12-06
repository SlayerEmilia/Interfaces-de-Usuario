* RIU 7 separado de gestion-pedidos.js para no afectar RIU 5. */
(() => {
  "use strict";
  const KEY = "pedidosSupergato";
  const $ = id => document.getElementById(id);
  const leer = () => { try { const x = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(x) ? x : []; } catch { return []; } };
  const guardar = x => localStorage.setItem(KEY, JSON.stringify(x));
  const dinero = n => "$" + Number(n || 0).toLocaleString("es-CL");
  let seleccionado = null, pedidoActual = null;

  window.cargarVistaProcesamiento = contenedor => {
    fetch("procesamiento.html").then(r => { if (!r.ok) throw Error("No se pudo cargar procesamiento.html"); return r.text(); })
      .then(html => { contenedor.innerHTML = html; iniciar(); })
      .catch(e => { contenedor.textContent = "No se pudo cargar Procesamiento de Pedido."; console.error(e); });
  };

  function finalizado(p) { return ["enviado","rechazado"].includes(String(p.estado || "").toLowerCase()); }
  function cliente(p) { return p.cliente || {}; }
  function items(p) { return Array.isArray(p.items) ? p.items : Array.isArray(p.productos) ? p.productos : Array.isArray(p.detalles) ? p.detalles : []; }
  function telefono(c) { return c.telefono || c.fono || ""; }
  function precio(i) { return Number(i.precio ?? i.valorUnitario ?? i.valor ?? 0); }
  function cantidad(i) { return Number(i.cantidad || 0); }
  function subtotal(i) { return Number(i.subtotal ?? i.valorVenta ?? precio(i)*cantidad(i)); }

  function iniciar() {
    $("gp-procesar-seleccionado").addEventListener("click", abrirDetalle);
    $("gp-volver-listado").addEventListener("click", volver);
    $("gp-vb-administracion").addEventListener("change", validar);
    $("gp-vb-stock").addEventListener("change", validar);
    $("gp-destino").addEventListener("change", validar);
    $("gp-aceptar-proceso").addEventListener("click", aceptar);
    renderListado();
  }

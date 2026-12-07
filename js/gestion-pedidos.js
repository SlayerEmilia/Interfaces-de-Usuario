
/* ========================================
   SUPERGATO
   INTEGRANTE 4 · RIU 5 Y RIU 7
   PEDIDOS INGRESADOS Y PROCESAMIENTO
======================================== */

.gestion-pedidos {
    --gp-rojo: #d62828;
    --gp-amarillo: #f4c430;
    --gp-tinta: #292929;
    --gp-muted: #737373;
    --gp-borde: #e8e8e8;

    color: var(--gp-tinta);
    width: 100%;
    padding: 8px 0 24px;
    font-family: Arial, Helvetica, sans-serif;
}

/* ========================================
   ENCABEZADO
======================================== */

.gp-encabezado {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 18px;
    margin-bottom: 24px;
    flex-wrap: wrap;
}

.gp-encabezado h2 {
    font-size: 25px;
    margin: 4px 0 7px;
}

.gp-encabezado p {
    color: var(--gp-muted);
    margin: 0;
}

.gp-ceja {
    font-size: 10px !important;
    letter-spacing: 1.4px;
    font-weight: 800;
    color: var(--gp-rojo) !important;
    margin: 0 0 5px !important;
}

.gp-contador {
    background: #fff8e1;
    border: 1px solid #f3e5b1;
    border-radius: 12px;
    padding: 13px 20px;
    display: flex;
    flex-direction: column;
    min-width: 125px;
}

.gp-contador strong {
    font-size: 25px;
}

.gp-contador span {
    font-size: 11px;
    color: var(--gp-muted);
}

/* ========================================
   FILTROS
======================================== */

.gp-filtros {
    display: flex;
    gap: 12px;
    margin-bottom: 16px;
    flex-wrap: wrap;
}

.gp-filtros input {
    flex: 1;
    min-width: 220px;
}

.gp-filtros select {
    min-width: 180px;
}

/* ========================================
   CAMPOS
======================================== */

.gestion-pedidos input,
.gestion-pedidos select {
    width: 100%;
    padding: 11px 12px;
    border: 1px solid #d8d8d8;
    border-radius: 7px;
    background: #fff;
    color: var(--gp-tinta);
    font: inherit;
    box-sizing: border-box;
}

.gestion-pedidos input:focus,
.gestion-pedidos select:focus {
    outline: 2px solid var(--gp-amarillo);
    outline-offset: 1px;
}

/* ========================================
   TABLA DE PEDIDOS
======================================== */

.gp-tabla-wrap {
    overflow-x: auto;
    border: 1px solid var(--gp-borde);
    border-radius: 10px;
    background: white;
}

.gp-tabla {
    width: 100%;
    border-collapse: collapse;
    min-width: 680px;
}

.gp-tabla th,
.gp-tabla td {
    padding: 13px 12px;
    border-bottom: 1px solid #eee;
    text-align: left;
    font-size: 13px;
}

.gp-tabla th {
    background: #f8f6f4;
    color: #555;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: .4px;
}

.gp-tabla tr:last-child td {
    border-bottom: 0;
}

.gp-tabla tbody tr.seleccionado {
    background: #fff8e1;
}

.gp-tabla input[type="radio"] {
    width: 17px;
    height: 17px;
    accent-color: var(--gp-rojo);
}

/* ========================================
   ESTADOS
======================================== */

.gp-estado {
    display: inline-block;
    border-radius: 20px;
    padding: 5px 9px;
    background: #f1f1f1;
    font-size: 11px;
    font-weight: 700;
}

.gp-estado.aprobado,
.gp-estado.enviado {
    background: #e5f4e8;
    color: #287a40;
}

.gp-estado.rechazado {
    background: #ffe7e7;
    color: #b32626;
}

/* ========================================
   PANELES
======================================== */

.gp-panel {
    border: 1px solid var(--gp-borde);
    border-radius: 11px;
    padding: 20px;
    margin: 18px 0;
    background: #fff;
}

.gp-panel h3 {
    margin: 4px 0 8px;
    font-size: 18px;
}

.gp-panel > p:not(.gp-ceja) {
    color: var(--gp-muted);
    font-size: 13px;
}

.gp-panel-titulo {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    margin-bottom: 16px;
}

/* ========================================
   MENSAJES
======================================== */

.gp-mensaje {
    min-height: 20px;
    color: #287a40;
    font-size: 13px;
    margin: 12px 0;
}

/* ========================================
   FORMULARIOS
======================================== */

.gp-form-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px;
    margin-top: 20px;
}

.gp-form-grid label,
.gp-destino-label,
.gp-seleccion-proceso > label {
    display: flex;
    flex-direction: column;
    gap: 8px;
    font-size: 12px;
    font-weight: 700;
}

.gp-ancho-completo {
    grid-column: 1 / -1;
}

/* ========================================
   PASOS DE PROCESAMIENTO
======================================== */

.gp-pasos {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin: 20px 0;
}

.gp-paso {
    display: flex;
    align-items: center;
    gap: 12px;
    border: 1px solid var(--gp-borde);
    border-radius: 10px;
    padding: 13px;
}

.gp-paso > span {
    width: 30px;
    height: 30px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: #eee;
    font-weight: 800;
}

.gp-paso strong,
.gp-paso small {
    display: block;
}

.gp-paso small {
    font-size: 11px;
    color: var(--gp-muted);
    margin-top: 3px;
}

.gp-paso.activo {
    border-color: var(--gp-amarillo);
    background: #fffaf0;
}

.gp-paso.activo > span,
.gp-paso.completado > span {
    background: var(--gp-amarillo);
}

.gp-etapa-indicador {
    background: #fff4cf;
    padding: 9px 12px;
    border-radius: 7px;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: .6px;
}

/* ========================================
   SELECCIÓN DEL PEDIDO
======================================== */

.gp-seleccion-proceso {
    display: grid;
    grid-template-columns: minmax(200px, 280px) 1fr;
    gap: 15px;
    align-items: center;
}

.gp-resumen-proceso {
    font-size: 12px;
    line-height: 1.6;
    color: var(--gp-muted);
    padding: 10px 13px;
    background: #fafafa;
    border-radius: 7px;
}

/* ========================================
   VISTO BUENO ÚNICO Y DESTINO
======================================== */

.gp-form-grid label select {
    min-height: 44px;
    cursor: pointer;
}

#gp-visto-bueno {
    border-color: #d8d8d8;
}

#gp-destino:disabled {
    background: #eeeeee;
    color: #888;
    cursor: not-allowed;
    opacity: .7;
}

/* ========================================
   BOTONES
======================================== */

.gp-acciones,
.gp-acciones-finales {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    flex-wrap: wrap;
    margin-top: 20px;
}

.gestion-pedidos button {
    border: 0;
    border-radius: 7px;
    padding: 11px 15px;
    font-weight: 700;
    font-size: 12px;
    cursor: pointer;
    transition: filter .15s;
}

.gestion-pedidos button:hover:not(:disabled) {
    filter: brightness(.94);
}

.gestion-pedidos button:disabled {
    opacity: .45;
    cursor: not-allowed;
}

.gp-principal {
    background: var(--gp-rojo);
    color: white;
}

.gp-secundario {
    background: #f0eeee;
    color: #333;
}

.gp-peligro {
    background: #ffe6e6;
    color: #b32626;
}

#gp-aceptar-proceso {
    min-width: 125px;
}

#gp-aceptar-proceso:disabled {
    opacity: .45;
    cursor: not-allowed;
}

/* ========================================
   AVISOS
======================================== */

.gp-aviso {
    background: #fff8e1;
    border-left: 3px solid var(--gp-amarillo);
    padding: 12px;
    margin-top: 16px;
    font-size: 12px;
    color: #65551e;
}

/* ========================================
   VENTANA DE CONFIRMACIÓN
======================================== */

.gp-dialog {
    border: 0;
    border-radius: 12px;
    padding: 24px;
    max-width: 400px;
    width: calc(100% - 36px);
    box-shadow: 0 12px 40px #0003;
}

.gp-dialog::backdrop {
    background: #0007;
}

.gp-dialog h3 {
    margin-top: 0;
}

.gp-dialog p {
    font-size: 13px;
    line-height: 1.5;
    color: #666;
}

.gp-dialog .gp-acciones {
    margin-top: 20px;
}

/* ========================================
   ELEMENTOS OCULTOS
======================================== */

.gestion-pedidos [hidden] {
    display: none !important;
}

/* ========================================
   RESPONSIVE
======================================== */

@media (max-width: 900px) {

    .gp-encabezado h2 {
        font-size: 22px;
    }

    .gp-seleccion-proceso {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 650px) {

    .gestion-pedidos {
        padding: 0;
    }

    .gp-form-grid {
        grid-template-columns: 1fr;
    }

    .gp-ancho-completo {
        grid-column: auto;
    }

    .gp-pasos {
        gap: 7px;
    }

    .gp-paso {
        padding: 10px 8px;
    }

    .gp-acciones-finales {
        flex-direction: column;
    }

    .gp-acciones-finales button {
        width: 100%;
    }

    .gp-encabezado h2 {
        font-size: 21px;
    }

    .gp-acciones {
        flex-direction: column-reverse;
    }

    .gp-acciones button {
        width: 100%;
    }
}

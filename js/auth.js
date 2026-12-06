
/* ==========================================
   SUPERGATO - LOGIN Y NAVEGACION
   ========================================== */

"use strict";

// USUARIOS DEL SISTEMA
const usuarios = {
    maria: {
        contrasena: "usuario123",
        nombre: "Maria",
        perfil: "user"
    },

    admin: {
        contrasena: "admin123",
        nombre: "Administrador",
        perfil: "admin"
    }
};

// OPCIONES DEL MENU SEGUN EL PERFIL
const opciones = {
    user: ["Home", "Pedidos", "Pedidos Ingresados"],
    admin: ["Home", "Productos", "Procesamiento de Pedido"]
};

// VARIABLES DE SESION
let intentos = Number(sessionStorage.getItem("intentos")) || 0;
let sesion = null;

try {
    sesion = JSON.parse(sessionStorage.getItem("sesionSupergato"));
} catch (error) {
    sesion = null;
}

// ELEMENTOS DEL LOGIN
const formulario = document.getElementById("formLogin");
const usuario = document.getElementById("usuario");
const contrasena = document.getElementById("contrasena");
const error = document.getElementById("mensajeError");
const contador = document.getElementById("contadorIntentos");
const boton = document.getElementById("btnIngresar");
const modal = document.getElementById("modalBloqueo");

// ELEMENTOS PRINCIPALES
const pantallaLogin = document.getElementById("pantallaLogin");
const pantallaDashboard = document.getElementById("pantallaDashboard");
const menuNavegacion = document.getElementById("menuNavegacion");
const menuFooter = document.getElementById("menuFooter");
const cerrarSesion = document.getElementById("cerrarSesion");
const contenido = document.getElementById("contenidoVista");

// ACTUALIZAR INTENTOS
function actualizarIntentos() {
    contador.textContent = intentos + " de 3 intentos";

    if (intentos >= 3) {
        boton.disabled = true;
        usuario.disabled = true;
        contrasena.disabled = true;
        modal.hidden = false;
    }
}

// REGISTRAR ERROR DE LOGIN
function registrarError(mensaje) {
    intentos++;

    sessionStorage.setItem("intentos", intentos);

    error.textContent = mensaje;
    contrasena.value = "";

    actualizarIntentos();
}

// INICIAR SESION
formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();

    if (intentos >= 3) {
        actualizarIntentos();
        return;
    }

    const nombreUsuario = usuario.value.trim().toLowerCase();
    const clave = contrasena.value;

    if (!usuarios[nombreUsuario]) {
        registrarError("El usuario ingresado no existe.");
        return;
    }

    if (usuarios[nombreUsuario].contrasena !== clave) {
        registrarError("La contraseña es incorrecta.");
        return;
    }

    intentos = 0;
    sessionStorage.setItem("intentos", 0);

    sesion = {
        usuario: nombreUsuario,
        nombre: usuarios[nombreUsuario].nombre,
        perfil: usuarios[nombreUsuario].perfil
    };

    sessionStorage.setItem("sesionSupergato", JSON.stringify(sesion));

    error.textContent = "";

    location.hash = "home";

    mostrarPantalla();
});

// CERRAR MODAL DE BLOQUEO
document.getElementById("btnCerrarModal").addEventListener("click", function () {
    modal.hidden = true;
});

// CREAR MENU DE NAVEGACION
function crearMenu() {
    menuNavegacion.innerHTML = "";
    menuFooter.innerHTML = "";

    const menuPerfil = opciones[sesion.perfil];

    menuPerfil.forEach(function (nombre) {
        const pagina = nombre
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replaceAll(" ", "-");

        // BOTON DEL MENU SUPERIOR
        const botonMenu = document.createElement("button");

        botonMenu.type = "button";
        botonMenu.textContent = nombre;

        botonMenu.addEventListener("click", function () {
            navegar(pagina);
        });

        menuNavegacion.appendChild(botonMenu);

        // ENLACE DEL FOOTER
        const enlace = document.createElement("a");

        enlace.href = "#" + pagina;
        enlace.textContent = nombre;

        enlace.addEventListener("click", function (evento) {
            evento.preventDefault();
            navegar(pagina);
        });

        menuFooter.appendChild(enlace);
    });
}

// NAVEGAR ENTRE PANTALLAS
function navegar(pagina) {
    if (!sesion) return;

    const paginasPermitidas = opciones[sesion.perfil].map(function (nombre) {
        return nombre
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replaceAll(" ", "-");
    });

    if (!paginasPermitidas.includes(pagina)) {
        pagina = "home";
    }

    location.hash = pagina;
    mostrarDashboard();
}

// MOSTRAR DASHBOARD Y CARGAR VISTAS
function mostrarDashboard() {
    pantallaLogin.hidden = true;
    pantallaDashboard.hidden = false;

    menuNavegacion.hidden = false;
    cerrarSesion.hidden = false;

    document.body.classList.add("logueado");

    document.getElementById("tipoPerfil").textContent =
        sesion.perfil === "admin" ? "Administrador" : "Usuario";

    document.getElementById("saludo").textContent =
        "Bienvenido " + sesion.perfil.toUpperCase() + " (" + sesion.nombre + ")";

    document.getElementById("descripcionPerfil").textContent =
        "Sistema de gestión de pedidos SUPERGATO";

    crearMenu();

    const pagina = location.hash.replace("#", "") || "home";

    const paginasPermitidas = opciones[sesion.perfil].map(function (nombre) {
        return nombre
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replaceAll(" ", "-");
    });

    if (!paginasPermitidas.includes(pagina)) {
        location.hash = "home";
        mostrarDashboardHome();
        return;
    }

    contenido.innerHTML = "";

    const tarjetas = document.getElementById("opcionesDashboard");

    if (pagina === "home") {
        mostrarDashboardHome();
        return;
    }

    tarjetas.innerHTML = "";

    if (pagina === "productos") {

        if (typeof cargarVistaProductos === "function") {
            cargarVistaProductos(contenido);
        } else {
            contenido.textContent = "No se pudo cargar la vista de productos.";
        }

    } else if (pagina === "pedidos") {

        if (typeof cargarVistaPedidos === "function") {
            cargarVistaPedidos(contenido);
        } else {
            contenido.textContent = "No se pudo cargar la vista de pedidos.";
        }

    } else if (pagina === "pedidos-ingresados") {

        if (typeof cargarVistaPedidosIngresados === "function") {
            cargarVistaPedidosIngresados(contenido);
        } else {
            contenido.textContent = "No se pudo cargar la vista de pedidos ingresados.";
        }

    } else if (pagina === "procesamiento-de-pedido") {

        if (typeof cargarVistaProcesamiento === "function") {
            cargarVistaProcesamiento(contenido);
        } else {
            contenido.textContent = "No se pudo cargar la vista de procesamiento.";
        }
    }
}

// MOSTRAR PAGINA PRINCIPAL
function mostrarDashboardHome() {
    contenido.innerHTML = "";

    const tarjetas = document.getElementById("opcionesDashboard");
    tarjetas.innerHTML = "";

    const menuPerfil = opciones[sesion.perfil];

    menuPerfil.forEach(function (nombre) {
        if (nombre === "Home") return;

        const tarjeta = document.createElement("button");
        tarjeta.type = "button";
        tarjeta.className = "tarjeta-dashboard";
        tarjeta.textContent = nombre;

        const pagina = nombre
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replaceAll(" ", "-");

        tarjeta.addEventListener("click", function () {
            navegar(pagina);
        });

        tarjetas.appendChild(tarjeta);
    });
}

// MOSTRAR LOGIN O DASHBOARD
function mostrarPantalla() {
    if (sesion && usuarios[sesion.usuario] &&
        usuarios[sesion.usuario].perfil === sesion.perfil) {

        mostrarDashboard();

    } else {
        sesion = null;

        sessionStorage.removeItem("sesionSupergato");

        pantallaLogin.hidden = false;
        pantallaDashboard.hidden = true;

        menuNavegacion.hidden = true;
        cerrarSesion.hidden = true;

        document.body.classList.remove("logueado");

        actualizarIntentos();
    }
}

// CERRAR SESION
cerrarSesion.addEventListener("click", function () {
    sessionStorage.removeItem("sesionSupergato");

    sesion = null;

    location.hash = "";

    mostrarPantalla();
});

// DETECTAR CAMBIOS EN LA DIRECCION
window.addEventListener("hashchange", function () {
    if (sesion) {
        mostrarDashboard();
    }
});

// INICIAR SISTEMA
actualizarIntentos();
mostrarPantalla();


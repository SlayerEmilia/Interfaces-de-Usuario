# Entrega de cambios · Supergato

Este paquete contiene una propuesta de integración para los módulos del Integrante 2 y del Integrante 4.

## Archivos incluidos

- `pedidos.html` y `js/pedidos.js`: formulario de pedidos, validación de RUN chileno, teléfono y correo, búsqueda de productos desde el catálogo, cálculo de subtotales/total, confirmación y guardado.
- `pedidos-ingresados.html`: listado, búsqueda, filtro, selección única, edición de datos del cliente y eliminación confirmada.
- `procesamiento.html`: flujo en dos etapas, dos selectores de visto bueno y derivación a Producción o Bodega.
- `css/pedidos.css` y `css/gestion-pedidos.css`: estilos.
- `js/gestion-pedidos.js`: lógica de los módulos del Integrante 4.
- `index.html` y `js/auth.js`: integración de las vistas con el menú por perfil.

## Integración de datos

Los dos módulos usan la misma clave de `localStorage`: `pedidosSupergato`.
Cada pedido guarda `id`, `fecha`, `cliente`, `productos`, `detalles`, `total`, `estado`, `etapa`, `vistosBuenos` y `destino`. La propiedad `productos` conserva `productoId`, nombre, cantidad, precio y subtotal para que el módulo de Productos pueda reconocer los productos utilizados.

El catálogo se lee desde `productosSupergato`, que es la clave utilizada por el módulo del Integrante 3.

## Cómo aplicar

1. Descomprime el paquete en una copia del repositorio.
2. Copia los archivos respetando las carpetas indicadas.
3. Reemplaza `index.html` y `js/auth.js` por las versiones incluidas.
4. Mantén los archivos existentes `css/styles.css`, `css/productos.css` y `js/productos.js` del repositorio.
5. Ejecuta el proyecto mediante un servidor local (por ejemplo, Live Server), ya que las vistas se cargan con `fetch`.
6. Inicia sesión con `maria / usuario123` para probar Pedidos y Pedidos Ingresados; usa `admin / admin123` para Productos y Procesamiento de Pedido.

## Flujo de prueba

1. En Productos, registra al menos un producto habilitado con precio y stock.
2. Entra como `maria`, registra un pedido con un RUN válido y elige el producto del catálogo.
3. Abre Pedidos Ingresados, selecciona una sola fila y prueba editar o eliminar.
4. Entra como `admin`, abre Procesamiento de Pedido, aprueba ambos vistos buenos y avanza a la segunda etapa.
5. Selecciona Producción o Bodega y confirma el envío.

## Alcance y limitaciones

- Los cambios están preparados para integrarse con el código actual, pero requieren pruebas finales en el navegador y revisión del grupo.
- La edición de pedidos modifica los datos del cliente; el detalle de productos no se edita desde esa pantalla.
- El procesamiento registra el destino y el estado de envío en `localStorage`; no se conecta a un sistema externo real de Producción o Bodega.
- `localStorage` es almacenamiento local del navegador, no una base de datos compartida entre equipos.

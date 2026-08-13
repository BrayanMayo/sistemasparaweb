// Cargar carrito desde localStorage o inicializarlo si no existe
let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
// Al cargar la página, actualizar la interfaz si existe la sección del carrito
document.addEventListener('DOMContentLoaded', () => {
   actualizarInterfazCarrito();
});
/**
* Agrega un producto al carrito y lo guarda en localStorage
*/
function agregarAlCarrito(nombre, precio) {
   carrito.push({ nombre, precio });
   localStorage.setItem('carrito', JSON.stringify(carrito));
   actualizarInterfazCarrito();
   alert(`¡Se ha añadido "${nombre}" al carrito!`);
}
/**
* Renderiza los elementos del carrito y calcula el total
*/
function actualizarInterfazCarrito() {
   const listaCarrito = document.getElementById('lista-carrito');
   const totalElemento = document.getElementById('total-carrito');
   if (listaCarrito && totalElemento) {
       listaCarrito.innerHTML = '';
       let total = 0;
       if (carrito.length === 0) {
           listaCarrito.innerHTML = '<li>El carrito está vacío.</li>';
       } else {
           carrito.forEach((item, index) => {
               total += item.precio;
               const li = document.createElement('li');
               li.innerHTML = `
<span>${item.nombre} - $${item.precio}.00 MXN</span>
<button class="btn-eliminar" onclick="eliminarItem(${index})">X</button>
               `;
               listaCarrito.appendChild(li);
           });
       }
       totalElemento.textContent = total.toFixed(2);
   }
}
/**
* Elimina un producto específico del carrito por su índice
*/
function eliminarItem(index) {
   carrito.splice(index, 1);
   localStorage.setItem('carrito', JSON.stringify(carrito));
   actualizarInterfazCarrito();
}
/**
* Vacía completamente el carrito de compras
*/
function vaciarCarrito() {
   if (carrito.length === 0) {
       alert("El carrito ya está vacío.");
       return;
   }
   carrito = [];
   localStorage.removeItem('carrito');
   actualizarInterfazCarrito();
}
/* ==========================================================================
  PROCESO DE COMPRA Y MODAL
  ========================================================================== */
function abrirModalCompra() {
   if (carrito.length === 0) {
       alert("Tu carrito está vacío. Agrega productos antes de comprar.");
       return;
   }
   const modal = document.getElementById('modalCompra');
   if (modal) {
       modal.style.display = 'flex';
   }
}
function cerrarModalCompra() {
   const modal = document.getElementById('modalCompra');
   if (modal) {
       modal.style.display = 'none';
   }
}
// Evento para procesar el pago y finalizar la compra
document.addEventListener('DOMContentLoaded', () => {
   const formCheckout = document.getElementById('formCheckout');
   if (formCheckout) {
       formCheckout.addEventListener('submit', async (e) => {
           e.preventDefault();
           // 1. Obtener los datos ingresados en el formulario
           const cliente = document.getElementById('nombreCliente').value.trim();
           const direccion = document.getElementById('direccionCliente').value.trim();
           const correoInput = document.getElementById('correoCliente') || document.getElementById('emailCliente') || document.getElementById('correo');
           const correo = correoInput ? correoInput.value.trim() : 'cliente@ejemplo.com';
           const idVenta = Math.floor(Math.random() * 9000) + 1000;
           const fechaHoy = new Date().toISOString().split('T')[0];
           // 2. Enviar datos a MySQL mediante PHP asíncrono
           const formData = new FormData();
           formData.append('id', idVenta);
           formData.append('nombre', cliente);
           formData.append('correo', correo);
           formData.append('direccion', direccion);
           formData.append('fecha', fechaHoy);
           try {
               const response = await fetch('php/guardar_venta.php', {
                   method: 'POST',
                   body: formData
               });
               const res = await response.json();
               if (res.status === 'success') {
                   console.log("Venta guardada en MySQL con éxito.");
               }
           } catch (error) {
               console.warn("Servidor PHP no detectado o error de red. Ejecutando localmente.", error);
           }
           // 3. Alerta de confirmación de compra
           alert(`¡Gracias por tu compra, ${cliente}!\nTu pedido será enviado a: ${direccion}`);
           // 4. Muestra la tabla en pantalla e inserta los datos
           agregarFilaTabla(idVenta, cliente, correo, fechaHoy);
           // 5. Limpiar carrito, formulario y cerrar modal
           vaciarCarrito();
           cerrarModalCompra();
           formCheckout.reset();
       });
   }
   /* ==========================================================================
      VALIDACIÓN DEL FORMULARIO DE CONTACTO (contacto.html)
      ========================================================================== */
   const formContacto = document.getElementById('formContacto');
   if (formContacto) {
       formContacto.addEventListener('submit', function (e) {
           e.preventDefault();
           document.getElementById('errorNombre').textContent = '';
           document.getElementById('errorEmail').textContent = '';
           document.getElementById('errorAsunto').textContent = '';
           document.getElementById('errorMensaje').textContent = '';
           document.getElementById('mensajeExito').textContent = '';
           const nombre = document.getElementById('nombre').value.trim();
           const email = document.getElementById('email').value.trim();
           const asunto = document.getElementById('asunto').value;
           const mensaje = document.getElementById('mensaje').value.trim();
           let esValido = true;
           if (nombre === '') {
               document.getElementById('errorNombre').textContent = 'El nombre es obligatorio.';
               esValido = false;
           }
           const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
           if (!regexEmail.test(email)) {
               document.getElementById('errorEmail').textContent = 'Ingrese un correo electrónico válido.';
               esValido = false;
           }
           if (asunto === '') {
               document.getElementById('errorAsunto').textContent = 'Debe seleccionar un asunto.';
               esValido = false;
           }
           if (mensaje.length < 10) {
               document.getElementById('errorMensaje').textContent = 'El mensaje debe contener al menos 10 caracteres.';
               esValido = false;
           }
           if (esValido) {
               document.getElementById('mensajeExito').textContent = '¡Mensaje enviado con éxito! Nos pondremos en contacto contigo pronto.';
               formContacto.reset();
           }
       });
   }
});
/* ==========================================================================
  CONEXIÓN CON BASE DE DATOS Y RENDERIZADO DE TABLA
  ========================================================================== */
// FETCH SELECT: Cargar productos desde MySQL al cargar la página
async function cargarProductosBaseDatos() {
   try {
       const response = await fetch('php/obtener_productos.php');
       const res = await response.json();
       if (res.status === 'success' && Array.isArray(res.data)) {
           console.log("Productos cargados desde DB:", res.data);
           res.data.forEach(item => {
               agregarFilaTabla(item.id, item.nombre, item.correo, item.fecha);
           });
       }
   } catch (error) {
       console.warn("No se pudieron cargar los datos de MySQL:", error);
   }
}
// Muestra la tabla e inserta el nuevo registro al realizar la compra
function agregarFilaTabla(id, nombre, correo, fecha) {
   const seccionTabla = document.getElementById('seccionTabla');
   if (seccionTabla) {
       seccionTabla.style.display = 'block';
   }
   const tbody = document.getElementById('contenidoTabla');
   if (tbody) {
       const fila = document.createElement('tr');
       fila.setAttribute('id', `fila-${id}`);
       fila.innerHTML = `
<td>${id}</td>
<td class="campo-nombre">${nombre}</td>
<td class="campo-correo">${correo}</td>
<td>${fecha}</td>
<td>
<button onclick="editarRegistro(${id})">Editar</button>
<button onclick="eliminarRegistro(${id})">Eliminar</button>
</td>
       `;
       tbody.appendChild(fila);
   }
}
// Función asíncrona para EDITAR el registro en la interfaz y en MySQL
async function editarRegistro(id) {
   const fila = document.getElementById(`fila-${id}`);
   if (!fila) return;
   const nombreActual = fila.querySelector('.campo-nombre').innerText;
   const correoActual = fila.querySelector('.campo-correo').innerText;
   const nuevoNombre = prompt("Editar Nombre del cliente:", nombreActual);
   const nuevoCorreo = prompt("Editar Correo electrónico:", correoActual);
   if (nuevoNombre !== null && nuevoCorreo !== null && nuevoNombre.trim() !== '' && nuevoCorreo.trim() !== '') {
       const formData = new FormData();
       formData.append('id', id);
       formData.append('nombre', nuevoNombre.trim());
       formData.append('correo', nuevoCorreo.trim());
       try {
           const response = await fetch('php/actualizar_producto.php', {
               method: 'POST',
               body: formData
           });
           const data = await response.json();
           if (data.status === 'success') {
               alert("Registro actualizado en MySQL correctamente.");
           } else {
               alert("Atención: " + data.message);
           }
       } catch (err) {
           console.warn("Error de conexión al servidor PHP. Se actualiza solo localmente.");
       }
       // Actualizar valores en el DOM
       fila.querySelector('.campo-nombre').innerText = nuevoNombre.trim();
       fila.querySelector('.campo-correo').innerText = nuevoCorreo.trim();
   }
}
// Función asíncrona para ELIMINAR el registro de la tabla y de MySQL
async function eliminarRegistro(id) {
   if (confirm(`¿Deseas eliminar permanentemente el registro ID #${id}?`)) {
       const formData = new FormData();
       formData.append('id', id);
       try {
           const response = await fetch('php/eliminar_producto.php', {
               method: 'POST',
               body: formData
           });
           const data = await response.json();
           if (data.status === 'success') {
               alert("Registro eliminado de la base de datos.");
           } else {
               alert("Atención: " + data.message);
           }
       } catch (err) {
           console.warn("Error de conexión al servidor PHP. Eliminación aplicada en vista local.");
       }
       // Eliminar fila visualmente
       const fila = document.getElementById(`fila-${id}`);
       if (fila) fila.remove();
   }
}
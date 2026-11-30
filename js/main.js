// Lógica completa: Carrito, Métodos de Pago, Login/Registro, Buscador, Filtros y Admin

const ADMIN_CLAVE = 'admin123';

// Estado guardado en localStorage
let carrito = JSON.parse(localStorage.getItem('pixelverse_carrito')) || [];
let juegosExtra = JSON.parse(localStorage.getItem('pixelverse_juegos_admin')) || [];
let usuarios = JSON.parse(localStorage.getItem('pixelverse_usuarios')) || [
    { nombre: 'Gamer Demo', email: 'gamer@pixelverse.com', pass: '123456' }
];
let usuarioActual = JSON.parse(localStorage.getItem('pixelverse_current_user')) || null;
let pedidos = JSON.parse(localStorage.getItem('pixelverse_pedidos')) || [];
let abrirCarritoTrasLogin = false;

// Referencias DOM
const contadorCarrito = document.getElementById('contador-carrito');
const listaCarrito = document.getElementById('lista-carrito');
const totalCarrito = document.getElementById('total-carrito');
const btnVaciar = document.getElementById('btn-vaciar');
const btnFinalizarCompra = document.getElementById('btn-finalizar-compra');
const btnCarritoNav = document.querySelector('[data-bs-target="#modalCarrito"]');
const contenedorProductos = document.getElementById('contenedor-productos');

// ==========================================
// 1. NOTIFICACIÓN FLOTANTE (TOAST)
// ==========================================
const toastWrapper = document.createElement('div');
toastWrapper.className = 'toast-container position-fixed bottom-0 end-0 p-3';
toastWrapper.style.zIndex = '1080';
toastWrapper.innerHTML = `
    <div id="toastCarrito" class="toast align-items-center text-white border-0 shadow-lg" role="alert" aria-live="assertive" aria-atomic="true"
         style="background-color: #181818; border-left: 4px solid #20e070 !important; border-radius: 10px;">
        <div class="d-flex align-items-center p-2">
            <div class="toast-body d-flex align-items-center gap-2">
                <i class="bi bi-check-circle-fill fs-5" style="color: #20e070;"></i>
                <div>
                    <strong class="d-block" style="font-size: 0.9rem;">¡Agregado al carrito!</strong>
                    <span id="toast-juego-nombre" class="text-white-50" style="font-size: 0.82rem;"></span>
                </div>
            </div>
            <button type="button" id="btn-toast-ver" class="btn btn-sm fw-bold ms-auto me-2"
                    style="background-color: #107c41; color: #fff; white-space: nowrap;">
                Ver carrito
            </button>
            <button type="button" class="btn-close btn-close-white me-1" data-bs-dismiss="toast" aria-label="Cerrar"></button>
        </div>
    </div>
`;
document.body.appendChild(toastWrapper);

const toastEl = document.getElementById('toastCarrito');
const toastJuegoNombre = document.getElementById('toast-juego-nombre');
const toastBootstrap = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2800 });

document.getElementById('btn-toast-ver').addEventListener('click', () => {
    toastBootstrap.hide();
    bootstrap.Modal.getOrCreateInstance(document.getElementById('modalCarrito')).show();
});

// ==========================================
// 2. INICIO DE SESIÓN Y REGISTRO DE USUARIOS
// ==========================================
const btnNavAuth = document.getElementById('btn-nav-auth');
const authGuestView = document.getElementById('auth-guest-view');
const authUserView = document.getElementById('auth-user-view');
const authError = document.getElementById('auth-error');
const authSuccess = document.getElementById('auth-success');
const authRedirectMsg = document.getElementById('auth-redirect-msg');

function actualizarUIUsuario() {
    const carritoAuthWarning = document.getElementById('carrito-auth-warning');
    const seccionPago = document.getElementById('seccion-pago');

    if (usuarioActual) {
        // Navbar muestra nombre del usuario
        btnNavAuth.className = 'btn btn-warning fw-bold';
        btnNavAuth.innerHTML = `<i class="bi bi-person-check-fill me-1"></i><span>${usuarioActual.nombre}</span>`;

        // Modal Auth muestra perfil e historial
        authGuestView.classList.add('d-none');
        authUserView.classList.remove('d-none');
        document.getElementById('user-profile-name').innerText = usuarioActual.nombre;
        document.getElementById('user-profile-email').innerText = usuarioActual.email;
        renderizarPedidosUsuario();

        // Carrito habilita pago
        if (carritoAuthWarning) carritoAuthWarning.classList.add('d-none');
        if (seccionPago) seccionPago.classList.remove('opacity-50');
    } else {
        btnNavAuth.className = 'btn btn-outline-warning';
        btnNavAuth.innerHTML = `<i class="bi bi-person-circle me-1"></i><span>Iniciar Sesión</span>`;

        authGuestView.classList.remove('d-none');
        authUserView.classList.add('d-none');

        // Carrito muestra aviso de bloqueo
        if (carritoAuthWarning) carritoAuthWarning.classList.remove('d-none');
        if (seccionPago) seccionPago.classList.add('opacity-50');
    }
    actualizarCarritoUI();
}

function renderizarPedidosUsuario() {
    const listaPedidos = document.getElementById('user-orders-list');
    if (!listaPedidos || !usuarioActual) return;

    const misPedidos = pedidos.filter(p => p.email === usuarioActual.email);
    if (misPedidos.length === 0) {
        listaPedidos.innerHTML = '<li class="list-group-item text-center text-white-50 small">Aún no tienes compras registradas.</li>';
        return;
    }

    listaPedidos.innerHTML = '';
    misPedidos.slice().reverse().forEach(p => {
        const li = document.createElement('li');
        li.className = 'list-group-item';
        li.innerHTML = `
            <div class="d-flex justify-content-between align-items-center">
                <strong class="text-warning">${p.folio}</strong>
                <span class="badge bg-success">${p.metodo}</span>
            </div>
            <small class="text-white-50 d-block">${p.resumen}</small>
            <div class="d-flex justify-content-between mt-1 small">
                <span class="text-white-50">${p.fecha}</span>
                <strong class="precio-xbox">$${p.total} MXN</strong>
            </div>
        `;
        listaPedidos.appendChild(li);
    });
}

// Login de usuario
document.getElementById('form-user-login').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim().toLowerCase();
    const pass = document.getElementById('login-pass').value;

    const encontrado = usuarios.find(u => u.email.toLowerCase() === email && u.pass === pass);
    if (!encontrado) {
        authError.innerText = 'Correo o contraseña incorrectos.';
        authError.classList.remove('d-none');
        authSuccess.classList.add('d-none');
        return;
    }

    usuarioActual = { nombre: encontrado.nombre, email: encontrado.email };
    localStorage.setItem('pixelverse_current_user', JSON.stringify(usuarioActual));
    authError.classList.add('d-none');
    authRedirectMsg.classList.add('d-none');
    e.target.reset();
    actualizarUIUsuario();

    if (abrirCarritoTrasLogin) {
        abrirCarritoTrasLogin = false;
        bootstrap.Modal.getOrCreateInstance(document.getElementById('modalAuth')).hide();
        setTimeout(() => {
            bootstrap.Modal.getOrCreateInstance(document.getElementById('modalCarrito')).show();
        }, 350);
    }
});

// Registro de usuario nuevo
document.getElementById('form-user-register').addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = document.getElementById('reg-nombre').value.trim();
    const email = document.getElementById('reg-email').value.trim().toLowerCase();
    const pass = document.getElementById('reg-pass').value;

    if (usuarios.some(u => u.email.toLowerCase() === email)) {
        authError.innerText = 'Este correo ya está registrado. Inicia sesión.';
        authError.classList.remove('d-none');
        return;
    }

    usuarios.push({ nombre, email, pass });
    localStorage.setItem('pixelverse_usuarios', JSON.stringify(usuarios));

    usuarioActual = { nombre, email };
    localStorage.setItem('pixelverse_current_user', JSON.stringify(usuarioActual));
    authError.classList.add('d-none');
    authRedirectMsg.classList.add('d-none');
    e.target.reset();
    actualizarUIUsuario();

    if (abrirCarritoTrasLogin) {
        abrirCarritoTrasLogin = false;
        bootstrap.Modal.getOrCreateInstance(document.getElementById('modalAuth')).hide();
        setTimeout(() => {
            bootstrap.Modal.getOrCreateInstance(document.getElementById('modalCarrito')).show();
        }, 350);
    }
});

// Cerrar sesión de usuario
document.getElementById('btn-user-logout').addEventListener('click', () => {
    usuarioActual = null;
    localStorage.removeItem('pixelverse_current_user');
    actualizarUIUsuario();
});

// Botón dentro del carrito para ir al login
document.getElementById('btn-ir-a-login').addEventListener('click', () => {
    abrirCarritoTrasLogin = true;
    authRedirectMsg.classList.remove('d-none');
    bootstrap.Modal.getOrCreateInstance(document.getElementById('modalCarrito')).hide();
    setTimeout(() => {
        bootstrap.Modal.getOrCreateInstance(document.getElementById('modalAuth')).show();
    }, 350);
});

// ==========================================
// 3. MÉTODOS DE PAGO Y FINALIZAR COMPRA
// ==========================================
document.querySelectorAll('input[name="metodoPago"]').forEach(radio => {
    radio.addEventListener('change', () => {
        document.getElementById('campos-tarjeta').classList.toggle('d-none', radio.id !== 'pago-tarjeta');
        document.getElementById('campos-paypal').classList.toggle('d-none', radio.id !== 'pago-paypal');
        document.getElementById('campos-oxxo').classList.toggle('d-none', radio.id !== 'pago-oxxo');
        document.getElementById('pago-error').classList.add('d-none');
    });
});

btnFinalizarCompra.addEventListener('click', () => {
    if (carrito.length === 0) return;

    // 1. Bloquear si no hay sesión iniciada
    if (!usuarioActual) {
        abrirCarritoTrasLogin = true;
        authRedirectMsg.classList.remove('d-none');
        bootstrap.Modal.getOrCreateInstance(document.getElementById('modalCarrito')).hide();
        setTimeout(() => {
            bootstrap.Modal.getOrCreateInstance(document.getElementById('modalAuth')).show();
        }, 350);
        return;
    }

    // 2. Validar método de pago elegido
    const metodoRadio = document.querySelector('input[name="metodoPago"]:checked');
    const metodoNombre = metodoRadio ? metodoRadio.value : 'Tarjeta';
    const pagoError = document.getElementById('pago-error');
    pagoError.classList.add('d-none');

    if (metodoRadio.id === 'pago-tarjeta') {
        const num = document.getElementById('input-num-tarjeta').value.replace(/\s+/g, '');
        const exp = document.getElementById('input-exp-tarjeta').value.trim();
        const cvv = document.getElementById('input-cvv-tarjeta').value.trim();
        if (num.length < 12 || exp.length < 4 || cvv.length < 3) {
            pagoError.innerText = 'Completa los datos de tu tarjeta (mín. 12 dígitos, vencimiento y CVV).';
            pagoError.classList.remove('d-none');
            return;
        }
    } else if (metodoRadio.id === 'pago-paypal') {
        const correoPP = document.getElementById('input-correo-paypal').value.trim();
        if (!correoPP.includes('@')) {
            pagoError.innerText = 'Ingresa un correo válido de PayPal.';
            pagoError.classList.remove('d-none');
            return;
        }
    }

    // 3. Registrar pedido y mostrar recibo
    const totalPagado = carrito.reduce((acc, item) => acc + item.precio * (item.cantidad || 1), 0);
    const folio = '#PV-' + Math.floor(100000 + Math.random() * 900000);
    const resumen = carrito.map(i => `${i.nombre} (x${i.cantidad || 1})`).join(', ');
    const refOxxo = metodoRadio.id === 'pago-oxxo'
        ? `<div class="mt-2 p-2 rounded bg-dark border border-warning small text-warning">Referencia OXXO: <strong>9300-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}</strong></div>`
        : '';

    pedidos.push({
        folio,
        email: usuarioActual.email,
        metodo: metodoNombre,
        resumen,
        total: totalPagado,
        fecha: new Date().toLocaleDateString('es-MX')
    });
    localStorage.setItem('pixelverse_pedidos', JSON.stringify(pedidos));

    carrito = [];
    guardarYActualizarCarrito();
    renderizarPedidosUsuario();

    listaCarrito.innerHTML = `
        <li class="list-group-item text-center py-4">
            <i class="bi bi-patch-check-fill fs-1 d-block mb-2" style="color: #20e070;"></i>
            <strong class="d-block fs-5">¡Compra Exitosa! (${folio})</strong>
            <span class="text-white-50 d-block small">Gamer: <strong class="text-white">${usuarioActual.nombre}</strong></span>
            <span class="text-white-50 d-block small">Método: <strong class="text-warning">${metodoNombre}</strong> • Total: <strong class="precio-xbox">$${totalPagado} MXN</strong></span>
            ${refOxxo}
        </li>
    `;

    setTimeout(() => {
        bootstrap.Modal.getOrCreateInstance(document.getElementById('modalCarrito')).hide();
        actualizarCarritoUI();
    }, 3500);
});

// ==========================================
// 4. CARRITO INTERACTIVO
// ==========================================
document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-agregar');
    if (!btn) return;

    const nombre = btn.getAttribute('data-nombre');
    const precio = parseFloat(btn.getAttribute('data-precio'));

    const existente = carrito.find(item => item.nombre === nombre);
    if (existente) {
        existente.cantidad = (existente.cantidad || 1) + 1;
    } else {
        carrito.push({ nombre, precio, cantidad: 1 });
    }

    guardarYActualizarCarrito();

    if (!btn.dataset.originalHtml) {
        btn.dataset.originalHtml = btn.innerHTML;
    }
    clearTimeout(btn._resetTimer);
    btn.innerHTML = '<i class="bi bi-check-lg me-1"></i> ¡Agregado!';
    btn.classList.add('btn-agregado-ok');

    btn._resetTimer = setTimeout(() => {
        btn.innerHTML = btn.dataset.originalHtml;
        btn.classList.remove('btn-agregado-ok');
    }, 1100);

    if (btnCarritoNav) {
        btnCarritoNav.classList.remove('cart-bounce');
        void btnCarritoNav.offsetWidth;
        btnCarritoNav.classList.add('cart-bounce');
    }

    toastJuegoNombre.innerText = nombre;
    toastBootstrap.show();
});

function guardarYActualizarCarrito() {
    localStorage.setItem('pixelverse_carrito', JSON.stringify(carrito));
    actualizarCarritoUI();
}

function actualizarCarritoUI() {
    const totalUnidades = carrito.reduce((suma, item) => suma + (item.cantidad || 1), 0);
    contadorCarrito.innerText = totalUnidades;
    listaCarrito.innerHTML = '';

    if (carrito.length === 0) {
        listaCarrito.innerHTML = '<li class="list-group-item text-center text-white-50">Tu carrito está vacío.</li>';
        totalCarrito.innerText = '$0 MXN';
        if (btnFinalizarCompra) btnFinalizarCompra.disabled = true;
        return;
    }

    if (btnFinalizarCompra) {
        btnFinalizarCompra.disabled = false;
        btnFinalizarCompra.innerHTML = usuarioActual
            ? '<i class="bi bi-bag-check-fill me-1"></i>Finalizar Compra'
            : '<i class="bi bi-lock-fill me-1"></i>Iniciar Sesión para Comprar';
    }

    let total = 0;
    carrito.forEach((item, index) => {
        const cant = item.cantidad || 1;
        const subtotal = item.precio * cant;
        total += subtotal;

        const li = document.createElement('li');
        li.className = 'list-group-item d-flex justify-content-between align-items-center gap-2';
        li.innerHTML = `
            <div class="me-auto">
                <div class="fw-semibold">${item.nombre}</div>
                <small class="text-white-50">$${item.precio} MXN c/u</small>
            </div>
            <div class="d-flex align-items-center gap-1">
                <button class="btn btn-sm btn-outline-light px-2 py-0" onclick="cambiarCantidad(${index}, -1)">-</button>
                <span class="px-2 fw-bold">${cant}</span>
                <button class="btn btn-sm btn-outline-light px-2 py-0" onclick="cambiarCantidad(${index}, 1)">+</button>
            </div>
            <span class="precio-xbox fw-bold ms-2">$${subtotal}</span>
            <button class="btn btn-sm btn-outline-danger ms-1" onclick="eliminarProducto(${index})" title="Eliminar">&times;</button>
        `;
        listaCarrito.appendChild(li);
    });

    totalCarrito.innerText = `$${total} MXN`;
}

function cambiarCantidad(index, delta) {
    carrito[index].cantidad = (carrito[index].cantidad || 1) + delta;
    if (carrito[index].cantidad <= 0) {
        carrito.splice(index, 1);
    }
    guardarYActualizarCarrito();
}

function eliminarProducto(index) {
    carrito.splice(index, 1);
    guardarYActualizarCarrito();
}

if (btnVaciar) {
    btnVaciar.addEventListener('click', () => {
        carrito = [];
        guardarYActualizarCarrito();
    });
}

// ==========================================
// 5. BUSCADOR + FILTRO POR CONSOLA
// ==========================================
const botonesFiltro = document.querySelectorAll('.btn-filtro');
const inputBuscador = document.getElementById('buscador-juegos');

function aplicarFiltrosYBusqueda() {
    const botonActivo = document.querySelector('.btn-filtro.active');
    const filtroConsola = botonActivo ? botonActivo.getAttribute('data-filtro') : 'todos';
    const textoBusqueda = inputBuscador ? inputBuscador.value.trim().toLowerCase() : '';

    document.querySelectorAll('.tarjeta-producto').forEach(tarjeta => {
        const categoria = tarjeta.getAttribute('data-categoria');
        const titulo = tarjeta.querySelector('.card-title')?.innerText.toLowerCase() || '';

        const coincideConsola = (filtroConsola === 'todos' || categoria === filtroConsola);
        const coincideTexto = (textoBusqueda === '' || titulo.includes(textoBusqueda));

        tarjeta.style.display = (coincideConsola && coincideTexto) ? 'block' : 'none';
    });
}

botonesFiltro.forEach(boton => {
    boton.addEventListener('click', () => {
        botonesFiltro.forEach(b => b.classList.remove('active'));
        boton.classList.add('active');
        aplicarFiltrosYBusqueda();
    });
});

if (inputBuscador) {
    inputBuscador.addEventListener('input', aplicarFiltrosYBusqueda);
}

// ==========================================
// 6. PANEL DE ADMINISTRACIÓN
// ==========================================
const loginView = document.getElementById('admin-login-view');
const panelView = document.getElementById('admin-panel-view');
const formAdminLogin = document.getElementById('form-admin-login');
const adminLoginError = document.getElementById('admin-login-error');
const btnAdminLogout = document.getElementById('btn-admin-logout');
const formNuevoJuego = document.getElementById('form-nuevo-juego');
const adminListaJuegos = document.getElementById('admin-lista-juegos');

function verificarSesionAdmin() {
    const autenticado = sessionStorage.getItem('pixelverse_admin_auth') === 'true';
    if (loginView && panelView) {
        loginView.classList.toggle('d-none', autenticado);
        panelView.classList.toggle('d-none', !autenticado);
    }
}

if (formAdminLogin) {
    formAdminLogin.addEventListener('submit', (e) => {
        e.preventDefault();
        const pass = document.getElementById('admin-password').value;
        if (pass === ADMIN_CLAVE) {
            sessionStorage.setItem('pixelverse_admin_auth', 'true');
            adminLoginError.classList.add('d-none');
            formAdminLogin.reset();
            verificarSesionAdmin();
        } else {
            adminLoginError.classList.remove('d-none');
        }
    });
}

if (btnAdminLogout) {
    btnAdminLogout.addEventListener('click', () => {
        sessionStorage.removeItem('pixelverse_admin_auth');
        verificarSesionAdmin();
    });
}

function procesarImagenArchivo(file) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const maxW = 500;
                const scale = Math.min(1, maxW / img.width);
                canvas.width = img.width * scale;
                canvas.height = img.height * scale;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.78));
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    });
}

function obtenerEstiloConsola(consola) {
    if (consola === 'playstation') {
        return { border: 'border-primary', badge: 'bg-primary', icon: 'bi-playstation', btn: 'btn-primary', defaultTag: 'PS5' };
    }
    if (consola === 'nintendo') {
        return { border: 'border-danger', badge: 'bg-danger', icon: 'bi-nintendo-switch', btn: 'btn-danger', defaultTag: 'Switch' };
    }
    return { border: 'border-success', badge: 'bg-success', icon: 'bi-xbox', btn: 'btn-success', defaultTag: 'Xbox Series X|S' };
}

function renderizarJuegosAdmin() {
    document.querySelectorAll('.tarjeta-admin-custom').forEach(el => el.remove());

    if (adminListaJuegos) adminListaJuegos.innerHTML = '';

    if (juegosExtra.length === 0) {
        if (adminListaJuegos) {
            adminListaJuegos.innerHTML = '<li class="list-group-item text-center text-white-50">Aún no has agregado juegos personalizados.</li>';
        }
        aplicarFiltrosYBusqueda();
        return;
    }

    juegosExtra.forEach((juego, index) => {
        const estilo = obtenerEstiloConsola(juego.consola);
        const etiqueta = juego.etiqueta || estilo.defaultTag;

        if (contenedorProductos) {
            const col = document.createElement('div');
            col.className = 'col-md-4 tarjeta-producto tarjeta-admin-custom';
            col.setAttribute('data-categoria', juego.consola);
            col.innerHTML = `
                <div class="card card-xbox h-100 text-white ${estilo.border}">
                    <img src="${juego.imagen}" class="card-img-top" alt="${juego.nombre}" onerror="this.src='banner.jpg'">
                    <div class="card-body d-flex flex-column">
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <span class="badge ${estilo.badge}"><i class="bi ${estilo.icon} me-1"></i>${etiqueta}</span>
                            <small class="text-warning"><i class="bi bi-sparkles"></i> Nuevo</small>
                        </div>
                        <h5 class="card-title">${juego.nombre}</h5>
                        <p class="card-text text-white-50 small">${juego.descripcion}</p>
                        <p class="fw-bold precio-xbox fs-4 mt-auto mb-2">$${juego.precio.toLocaleString('es-MX')} MXN</p>
                        <button class="btn ${estilo.btn} w-100 btn-agregar" data-nombre="${juego.nombre} (${etiqueta})" data-precio="${juego.precio}">
                            <i class="bi bi-cart-plus me-1"></i>Agregar al Carrito
                        </button>
                    </div>
                </div>
            `;
            contenedorProductos.appendChild(col);
        }

        if (adminListaJuegos) {
            const li = document.createElement('li');
            li.className = 'list-group-item d-flex justify-content-between align-items-center';
            li.innerHTML = `
                <div class="d-flex align-items-center gap-2">
                    <img src="${juego.imagen}" alt="" style="width: 42px; height: 42px; object-fit: cover; border-radius: 6px;" onerror="this.src='banner.jpg'">
                    <div>
                        <strong class="d-block">${juego.nombre}</strong>
                        <small class="text-white-50">${etiqueta} • $${juego.precio} MXN</small>
                    </div>
                </div>
                <button type="button" class="btn btn-sm btn-outline-danger" onclick="eliminarJuegoAdmin(${index})">
                    <i class="bi bi-trash"></i> Eliminar
                </button>
            `;
            adminListaJuegos.appendChild(li);
        }
    });

    aplicarFiltrosYBusqueda();
}

if (formNuevoJuego) {
    formNuevoJuego.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nombre = document.getElementById('juego-nombre').value.trim();
        const consola = document.getElementById('juego-consola').value;
        const precio = parseFloat(document.getElementById('juego-precio').value);
        const etiqueta = document.getElementById('juego-etiqueta').value.trim();
        const descripcion = document.getElementById('juego-descripcion').value.trim();
        const fileInput = document.getElementById('juego-imagen-file');
        const urlInput = document.getElementById('juego-imagen-url').value.trim();

        let imagenFinal = urlInput || 'banner.jpg';
        if (fileInput.files && fileInput.files[0]) {
            imagenFinal = await procesarImagenArchivo(fileInput.files[0]);
        }

        juegosExtra.push({ nombre, consola, precio, etiqueta, descripcion, imagen: imagenFinal });
        localStorage.setItem('pixelverse_juegos_admin', JSON.stringify(juegosExtra));

        formNuevoJuego.reset();
        renderizarJuegosAdmin();
    });
}

function eliminarJuegoAdmin(index) {
    juegosExtra.splice(index, 1);
    localStorage.setItem('pixelverse_juegos_admin', JSON.stringify(juegosExtra));
    renderizarJuegosAdmin();
}

// ==========================================
// 7. FORMULARIO DE CONTACTO
// ==========================================
const formContacto = document.getElementById('formContacto');
const alertaContacto = document.getElementById('alertaContacto');

if (formContacto) {
    formContacto.addEventListener('submit', (e) => {
        e.preventDefault();
        alertaContacto.classList.remove('d-none');
        formContacto.reset();
        setTimeout(() => {
            alertaContacto.classList.add('d-none');
        }, 4000);
    });
}

// Inicializar todo al abrir
verificarSesionAdmin();
renderizarJuegosAdmin();
actualizarUIUsuario();
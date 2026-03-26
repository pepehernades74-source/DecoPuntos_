// Authentication Module - Versión Corregida
const Auth = {
    // Mostrar modal de autenticación
    mostrarModalAuth: function() {
        const modalHtml = `
            <div id="authModal" class="modal-overlay" style="display: flex;">
                <div class="modal-container auth-modal">
                    <div class="modal-header">
                        <div class="logo-modal">
                            <div class="logo-icon-modal">
                                <span class="material-icons-round">forest</span>
                            </div>
                            <h2>EcoSinergia</h2>
                        </div>
                        <p class="modal-subtitle" data-i18n="auth_subtitle">Accede a tu cuenta o crea una nueva</p>
                    </div>
                    
                    <div class="auth-tabs">
                        <button class="auth-tab active" data-tab="login" onclick="Auth.cambiarTab('login')">
                            <span class="material-icons-round">login</span>
                            <span data-i18n="login_tab">Iniciar Sesión</span>
                        </button>
                        <button class="auth-tab" data-tab="register" onclick="Auth.cambiarTab('register')">
                            <span class="material-icons-round">person_add</span>
                            <span data-i18n="register_tab">Registrarse</span>
                        </button>
                    </div>
                    
                    <div id="loginForm" class="auth-form active">
                        <div class="input-group">
                            <span class="material-icons-round">email</span>
                            <input type="email" id="loginEmail" placeholder="correo@ejemplo.com" data-i18n-placeholder="email_placeholder">
                        </div>
                        <div class="input-group">
                            <span class="material-icons-round">lock</span>
                            <input type="password" id="loginPassword" placeholder="Contraseña" data-i18n-placeholder="password_placeholder">
                            <button class="toggle-password" onclick="Auth.togglePassword('loginPassword')">
                                <span class="material-icons-round">visibility_off</span>
                            </button>
                        </div>
                        <div class="form-options">
                            <label class="checkbox-label">
                                <input type="checkbox" id="rememberMe">
                                <span data-i18n="remember_me">Recordarme</span>
                            </label>
                            <a href="#" class="forgot-password" data-i18n="forgot_password">¿Olvidaste tu contraseña?</a>
                        </div>
                        <button class="btn-auth" onclick="Auth.iniciarSesion()">
                            <span data-i18n="login_btn">Iniciar Sesión</span>
                        </button>
                    </div>
                    
                    <div id="registerForm" class="auth-form">
                        <div class="input-group">
                            <span class="material-icons-round">person</span>
                            <input type="text" id="regName" placeholder="Nombre completo" data-i18n-placeholder="fullname_placeholder">
                        </div>
                        <div class="input-group">
                            <span class="material-icons-round">email</span>
                            <input type="email" id="regEmail" placeholder="correo@ejemplo.com" data-i18n-placeholder="email_placeholder">
                        </div>
                        <div class="input-group">
                            <span class="material-icons-round">lock</span>
                            <input type="password" id="regPassword" placeholder="Contraseña" data-i18n-placeholder="password_placeholder">
                            <button class="toggle-password" onclick="Auth.togglePassword('regPassword')">
                                <span class="material-icons-round">visibility_off</span>
                            </button>
                        </div>
                        <div class="input-group">
                            <span class="material-icons-round">lock_outline</span>
                            <input type="password" id="regConfirmPassword" placeholder="Confirmar contraseña" data-i18n-placeholder="confirm_password_placeholder">
                        </div>
                        <button class="btn-auth" onclick="Auth.registrarUsuario()">
                            <span data-i18n="register_btn">Crear Cuenta</span>
                        </button>
                    </div>
                    
                    <div class="auth-footer">
                        <p data-i18n="auth_footer">Al continuar, aceptas nuestros</p>
                        <a href="#" onclick="Auth.mostrarTerminos(event)">Términos y Condiciones</a>
                        <span>|</span>
                        <a href="#" onclick="Auth.mostrarPoliticas(event)">Políticas de Privacidad</a>
                    </div>
                </div>
            </div>
        `;
        
        const container = document.getElementById('authModals');
        if (container) {
            container.innerHTML = modalHtml;
            I18n.traducir();
        }
    },

    cerrarModalAuth: function() {
        const modal = document.getElementById('authModal');
        if (modal) modal.remove();
    },

    cambiarTab: function(tab) {
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
        document.querySelector(`.auth-tab[data-tab="${tab}"]`).classList.add('active');
        
        document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
        document.getElementById(`${tab}Form`).classList.add('active');
    },

    togglePassword: function(inputId) {
        const input = document.getElementById(inputId);
        const button = input.parentElement.querySelector('.toggle-password span');
        
        if (input.type === 'password') {
            input.type = 'text';
            button.textContent = 'visibility';
        } else {
            input.type = 'password';
            button.textContent = 'visibility_off';
        }
    },

    registrarUsuario: function() {
        const nombre = document.getElementById('regName').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;
        
        if (!nombre || !email || !password) {
            UI.mostrarNotificacion(I18n.get('register_error_fields'), 'error');
            return;
        }
        
        if (password !== confirmPassword) {
            UI.mostrarNotificacion(I18n.get('register_error_password'), 'error');
            return;
        }
        
        const usuarioExistente = Data.usuariosRegistrados.find(u => u.email === email);
        if (usuarioExistente) {
            UI.mostrarNotificacion(I18n.get('register_error_email'), 'error');
            return;
        }
        
        const nuevoUsuario = {
            id: Data.usuariosRegistrados.length + 1,
            nombre: nombre,
            email: email,
            password: password,
            fechaRegistro: new Date().toISOString(),
            reciclajeTotal: 0,
            puntos: 0
        };
        
        Data.usuariosRegistrados.push(nuevoUsuario);
        Data.guardarUsuarios();
        
        UI.mostrarNotificacion(I18n.get('register_success'), 'success');
        
        document.getElementById('regName').value = '';
        document.getElementById('regEmail').value = '';
        document.getElementById('regPassword').value = '';
        document.getElementById('regConfirmPassword').value = '';
        this.cambiarTab('login');
    },

    iniciarSesion: function() {
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;
        const rememberMe = document.getElementById('rememberMe').checked;
        
        const usuario = Data.usuariosRegistrados.find(u => u.email === email && u.password === password);
        
        if (usuario) {
            Data.state.usuarioActual = usuario;
            
            if (rememberMe) {
                localStorage.setItem('ecosinergia_sesion', JSON.stringify(usuario));
            } else {
                sessionStorage.setItem('ecosinergia_sesion', JSON.stringify(usuario));
            }
            
            UI.mostrarNotificacion(I18n.get('login_success'), 'success');
            this.cerrarModalAuth();
            this.mostrarModalAceptarTerminos();
        } else {
            UI.mostrarNotificacion(I18n.get('login_error'), 'error');
        }
    },

    mostrarModalAceptarTerminos: function() {
        // Limpiar cualquier modal existente primero
        this.cerrarTodosLosModales();
        
        const modalHtml = `
            <div id="acceptTermsModal" class="modal-overlay" style="display: flex; z-index: 3000;">
                <div class="modal-container accept-modal">
                    <div class="modal-header">
                        <div class="warning-icon">
                            <span class="material-icons-round">gavel</span>
                        </div>
                        <h2 data-i18n="accept_title">Aceptación de Términos</h2>
                    </div>
                    <div class="modal-content">
                        <p data-i18n="accept_text">Para continuar usando EcoSinergia, debes aceptar nuestros Términos y Condiciones y Políticas de Privacidad.</p>
                        <div class="accept-buttons">
                            <button class="btn-primary" onclick="Auth.aceptarTerminos()" data-i18n="accept_btn">Aceptar Términos</button>
                            <button class="btn-secondary" onclick="Auth.verTerminosCompletos()" data-i18n="view_terms">Ver Términos Completos</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const container = document.getElementById('authModals');
        if (container) {
            container.insertAdjacentHTML('beforeend', modalHtml);
            I18n.traducir();
        }
    },

    cerrarModalAceptarTerminos: function() {
        const modal = document.getElementById('acceptTermsModal');
        if (modal) modal.remove();
    },

    aceptarTerminos: function() {
        Data.state.terminosAceptados = true;
        localStorage.setItem('ecosinergia_terminos', 'true');
        this.cerrarModalAceptarTerminos();
        App.mostrarAppPrincipal();
    },

    verTerminosCompletos: function() {
        // Cerrar el modal de aceptación y mostrar términos
        this.cerrarModalAceptarTerminos();
        this.mostrarTerminos();
    },

    mostrarTerminos: function(event) {
        if (event) event.preventDefault();
        
        // Limpiar cualquier modal de términos existente
        const existingModal = document.getElementById('termsModal');
        if (existingModal) existingModal.remove();
        
        const modalHtml = `
            <div id="termsModal" class="modal-overlay" style="display: flex; z-index: 3001;">
                <div class="modal-container terms-modal">
                    <div class="modal-header">
                        <h2 data-i18n="terms_title">📜 Términos y Condiciones</h2>
                        <button class="modal-close" onclick="Auth.cerrarTermsModal()">
                            <span class="material-icons-round">close</span>
                        </button>
                    </div>
                    <div class="modal-content">
                        <div class="terms-content">
                            <h3 data-i18n="terms_section1">1. Aceptación de Términos</h3>
                            <p data-i18n="terms_text1">Al acceder y utilizar la plataforma EcoSinergia, usted acepta cumplir con estos términos y condiciones. Si no está de acuerdo con alguna parte de estos términos, no podrá acceder al servicio.</p>
                            
                            <h3 data-i18n="terms_section2">2. Uso del Servicio</h3>
                            <p data-i18n="terms_text2">EcoSinergia es una plataforma de gestión ambiental que permite a los usuarios registrar actividades de reciclaje, acumular EcoCréditos y acceder a información sobre centros de reciclaje cercanos.</p>
                            
                            <h3 data-i18n="terms_section3">3. Responsabilidades del Usuario</h3>
                            <p data-i18n="terms_text3">El usuario se compromete a proporcionar información verídica, mantener la confidencialidad de su cuenta y utilizar el servicio de manera ética y responsable.</p>
                            
                            <h3 data-i18n="terms_section4">4. EcoCréditos y Recompensas</h3>
                            <p data-i18n="terms_text4">Los EcoCréditos son puntos obtenidos por actividades de reciclaje. Estos puntos son personales e intransferibles, y pueden ser canjeados por beneficios exclusivos.</p>
                            
                            <h3 data-i18n="terms_section5">5. Modificaciones</h3>
                            <p data-i18n="terms_text5">Nos reservamos el derecho de modificar estos términos en cualquier momento. Las modificaciones serán notificadas a través de la plataforma.</p>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn-secondary" onclick="Auth.cerrarTermsModal()" data-i18n="close_btn">Cerrar</button>
                    </div>
                </div>
            </div>
        `;
        
        const container = document.getElementById('authModals');
        if (container) {
            container.insertAdjacentHTML('beforeend', modalHtml);
            I18n.traducir();
        }
    },

    cerrarTermsModal: function() {
        const modal = document.getElementById('termsModal');
        if (modal) {
            modal.remove();
        }
        // Volver a mostrar el modal de aceptación de términos
        this.mostrarModalAceptarTerminos();
    },
    
    mostrarPoliticas: function(event) {
        if (event) event.preventDefault();
        
        // Limpiar cualquier modal de políticas existente
        const existingModal = document.getElementById('privacyModal');
        if (existingModal) existingModal.remove();
        
        const modalHtml = `
            <div id="privacyModal" class="modal-overlay" style="display: flex; z-index: 3001;">
                <div class="modal-container terms-modal">
                    <div class="modal-header">
                        <h2 data-i18n="privacy_title">🔒 Políticas de Privacidad</h2>
                        <button class="modal-close" onclick="Auth.cerrarPrivacyModal()">
                            <span class="material-icons-round">close</span>
                        </button>
                    </div>
                    <div class="modal-content">
                        <div class="terms-content">
                            <h3 data-i18n="privacy_section1">1. Información que Recopilamos</h3>
                            <p data-i18n="privacy_text1">Recopilamos información personal como nombre, correo electrónico, datos de reciclaje, y ubicación geográfica (con su consentimiento) para proporcionar nuestros servicios.</p>
                            
                            <h3 data-i18n="privacy_section2">2. Uso de la Información</h3>
                            <p data-i18n="privacy_text2">Utilizamos su información para: gestionar su cuenta, registrar actividades de reciclaje, calcular EcoCréditos, mejorar nuestros servicios y enviar comunicaciones relevantes.</p>
                            
                            <h3 data-i18n="privacy_section3">3. Protección de Datos</h3>
                            <p data-i18n="privacy_text3">Implementamos medidas de seguridad técnicas y organizativas para proteger su información contra acceso no autorizado, alteración o destrucción.</p>
                            
                            <h3 data-i18n="privacy_section4">4. Compartir Información</h3>
                            <p data-i18n="privacy_text4">No vendemos ni compartimos su información personal con terceros sin su consentimiento, excepto cuando sea requerido por ley.</p>
                            
                            <h3 data-i18n="privacy_section5">5. Sus Derechos</h3>
                            <p data-i18n="privacy_text5">Usted tiene derecho a acceder, rectificar, cancelar u oponerse al tratamiento de sus datos personales. Puede ejercer estos derechos contactándonos.</p>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn-secondary" onclick="Auth.cerrarPrivacyModal()" data-i18n="close_btn">Cerrar</button>
                    </div>
                </div>
            </div>
        `;
        
        const container = document.getElementById('authModals');
        if (container) {
            container.insertAdjacentHTML('beforeend', modalHtml);
            I18n.traducir();
        }
    },
    
    cerrarPrivacyModal: function() {
        const modal = document.getElementById('privacyModal');
        if (modal) {
            modal.remove();
        }
        // Volver a mostrar el modal de aceptación de términos
        this.mostrarModalAceptarTerminos();
    },

    cerrarTodosLosModales: function() {
        const modales = ['acceptTermsModal', 'termsModal', 'privacyModal'];
        modales.forEach(id => {
            const modal = document.getElementById(id);
            if (modal) modal.remove();
        });
    },

    cerrarSesion: function() {
        Data.state.usuarioActual = null;
        Data.state.terminosAceptados = false;
        Data.state.ecoCreditos = 0;
        Data.state.residuosRecibidos = 0;
        Data.state.alertasActivas = 0;
        Data.state.metaLograda = 0;
        Data.state.arbolesSalvados = 0;
        
        localStorage.removeItem('ecosinergia_sesion');
        sessionStorage.removeItem('ecosinergia_sesion');
        localStorage.removeItem('ecosinergia_terminos');
        
        const appContent = document.getElementById('appContent');
        if (appContent) appContent.style.display = 'none';
        
        // Limpiar todos los modales
        this.cerrarTodosLosModales();
        
        App.mostrarAuth();
    }
};
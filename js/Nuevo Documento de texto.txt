// Main Application Module
const App = {
    init: function() {
        // Inicializar módulos
        Data.init();
        
        // Verificar si hay sesión activa
        if (Data.state.usuarioActual && Data.state.terminosAceptados) {
            this.mostrarAppPrincipal();
        } else if (Data.state.usuarioActual && !Data.state.terminosAceptados) {
            Auth.mostrarModalAceptarTerminos();
        } else {
            this.mostrarAuth();
        }
    },
    
    mostrarAuth: function() {
        Auth.mostrarModalAuth();
    },
    
    mostrarAppPrincipal: function() {
        // Ocultar modales de auth
        const authModals = document.getElementById('authModals');
        if (authModals) authModals.innerHTML = '';
        
        // Mostrar contenido principal
        const appContent = document.getElementById('appContent');
        if (appContent) appContent.style.display = 'flex';
        
        // Renderizar vistas
        UI.renderizarVistas();
        
        // Inicializar eventos de UI
        UI.initEventos();
        
        // Traducir página
        I18n.traducir();
        
        // Actualizar dashboard
        UI.actualizarDashboard();
        
        // Seleccionar material por defecto
        const defaultMaterial = document.querySelector('.material-btn');
        if (defaultMaterial) {
            defaultMaterial.classList.add('active');
            Recycling.materialSeleccionado = defaultMaterial.getAttribute('data-material') || 'plastic';
        }
        
        // Agregar mensajes de bienvenida
        UI.agregarAlLog(`🌱 ${I18n.get('welcome_ecosinergia')}`);
        UI.agregarAlLog(`🎯 ${I18n.get('weekly_goal')}: 200kg`);
        UI.mostrarNotificacion(I18n.get('welcome_message'), 'success');
    }
};

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
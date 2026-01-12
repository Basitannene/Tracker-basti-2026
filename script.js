document.addEventListener('DOMContentLoaded', () => {
    
    // --- DATOS ---
    const habitos = [
        "Levantarme a las 5 🕔", "Gym 💪", "Ducha fría 🚿", "No fap 🛡️",
        "Leer 📖", "Trabajo 💼", "Finanzas 💰", "No alcohol 🥤",
        "MMA 🥋", "Boxeo 🥊", "Estudio 🧠", "Organizar siguiente día 📝"
    ];
    const dias = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
    const totalSemanas = 52;
    
    const app = document.getElementById('app');
    const selector = document.getElementById('selectorSemana');
    
    // Elementos de Estadísticas
    const uiSemanaPorcentaje = document.getElementById('semana-porcentaje');
    const uiBarraSemana = document.getElementById('barra-semana');
    const uiSemanaHecho = document.getElementById('semana-hecho');
    const uiSemanaFalta = document.getElementById('semana-falta');
    
    const uiAnualPorcentaje = document.getElementById('anual-porcentaje');
    const uiBarraAnual = document.getElementById('barra-anual');
    const uiAnualTotal = document.getElementById('anual-total');
    const uiHeatmap = document.getElementById('heatmap');

    // Inicializar
    init();

    function init() {
        // Llenar selector
        for (let i = 1; i <= totalSemanas; i++) {
            const opcion = document.createElement('option');
            opcion.value = i;
            opcion.textContent = `Semana ${i}`;
            selector.appendChild(opcion);
        }

        // Cargar semana guardada
        const semanaGuardada = localStorage.getItem('ultimaSemanaVista') || 1;
        selector.value = semanaGuardada;
        
        cargarTodo(semanaGuardada);

        // Evento cambio de semana
        selector.addEventListener('change', (e) => {
            const semana = e.target.value;
            localStorage.setItem('ultimaSemanaVista', semana);
            cargarTodo(semana);
        });
    }

    // Función Maestra: Renderiza y Calcula todo
    function cargarTodo(semana) {
        renderizarTabla(semana);
        calcularEstadisticas(semana);
        renderizarHeatmap();
    }

    function renderizarTabla(numeroSemana) {
        app.innerHTML = '';
        const tabla = document.createElement('table');
        
        // Encabezado
        const thead = document.createElement('thead');
        const trHead = document.createElement('tr');
        trHead.innerHTML = `<th>Hábitos</th>` + dias.map(d => `<th>${d}</th>`).join('');
        thead.appendChild(trHead);
        tabla.appendChild(thead);

        // Cuerpo
        const tbody = document.createElement('tbody');
        habitos.forEach((habito, indexH) => {
            const tr = document.createElement('tr');
            const tdNombre = document.createElement('td');
            tdNombre.textContent = habito;
            tr.appendChild(tdNombre);

            dias.forEach((dia, indexD) => {
                const td = document.createElement('td');
                const chk = document.createElement('input');
                chk.type = 'checkbox';
                
                const id = `h${indexH}_s${numeroSemana}_d${indexD}`;
                chk.checked = localStorage.getItem(id) === 'true';

                chk.addEventListener('change', () => {
                    localStorage.setItem(id, chk.checked);
                    // Al cambiar, recalculamos estadísticas en tiempo real
                    calcularEstadisticas(numeroSemana);
                    renderizarHeatmap(); 
                });

                td.appendChild(chk);
                tr.appendChild(td);
            });
            tbody.appendChild(tr);
        });
        tabla.appendChild(tbody);
        app.appendChild(tabla);
    }

    function calcularEstadisticas(semanaActual) {
        // --- 1. Estadísticas Semanales ---
        let hechosSemana = 0;
        const totalPosibleSemana = habitos.length * dias.length; // 12 * 7 = 84

        habitos.forEach((_, h) => {
            dias.forEach((_, d) => {
                const id = `h${h}_s${semanaActual}_d${d}`;
                if (localStorage.getItem(id) === 'true') hechosSemana++;
            });
        });

        const porcentajeSemana = Math.round((hechosSemana / totalPosibleSemana) * 100);
        
        // Actualizar UI Semana
        uiSemanaPorcentaje.textContent = `${porcentajeSemana}%`;
        uiBarraSemana.style.width = `${porcentajeSemana}%`;
        uiSemanaHecho.textContent = hechosSemana;
        uiSemanaFalta.textContent = totalPosibleSemana - hechosSemana;

        // --- 2. Estadísticas Anuales ---
        let hechosAnual = 0;
        // Total posible = 52 semanas * hábitos * días
        const totalPosibleAnual = totalSemanas * habitos.length * dias.length;

        // Recorremos TODO el año (puede tardar unos ms pero es rápido)
        for (let s = 1; s <= totalSemanas; s++) {
            for (let h = 0; h < habitos.length; h++) {
                for (let d = 0; d < dias.length; d++) {
                    const id = `h${h}_s${s}_d${d}`;
                    if (localStorage.getItem(id) === 'true') hechosAnual++;
                }
            }
        }

        const porcentajeAnual = ((hechosAnual / totalPosibleAnual) * 100).toFixed(1); // 1 decimal

        // Actualizar UI Anual
        uiAnualPorcentaje.textContent = `${porcentajeAnual}%`;
        uiBarraAnual.style.width = `${porcentajeAnual}%`;
        uiAnualTotal.textContent = hechosAnual;
    }

    function renderizarHeatmap() {
        uiHeatmap.innerHTML = '';
        const totalItemsSemana = habitos.length * dias.length;

        for (let s = 1; s <= totalSemanas; s++) {
            let count = 0;
            // Contamos solo esta semana para el cuadrito
            for (let h = 0; h < habitos.length; h++) {
                for (let d = 0; d < dias.length; d++) {
                    if (localStorage.getItem(`h${h}_s${s}_d${d}`) === 'true') count++;
                }
            }

            // Calculamos intensidad del color
            const pct = count / totalItemsSemana;
            let claseColor = 'nivel-0';
            if (pct > 0) claseColor = 'nivel-1';
            if (pct > 0.4) claseColor = 'nivel-2';
            if (pct > 0.7) claseColor = 'nivel-3';
            if (pct === 1) claseColor = 'nivel-4';

            const cuadro = document.createElement('div');
            cuadro.className = `cuadro-semana ${claseColor}`;
            cuadro.textContent = s;
            cuadro.title = `Semana ${s}: ${Math.round(pct*100)}%`;
            
            // Al hacer clic en un cuadrito, viajas a esa semana
            cuadro.addEventListener('click', () => {
                selector.value = s;
                cargarTodo(s);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });

            uiHeatmap.appendChild(cuadro);
        }
    }
});
document.addEventListener('DOMContentLoaded', () => {
    const btnStart = document.getElementById('btn-start');
    const introOverlay = document.getElementById('intro-overlay');
    const paperContainer = document.getElementById('carta');
    const audio = document.getElementById('typewriter-sound');
    const bgMusic = document.getElementById('bg-music');
    
    // Referencia a la instancia de Typed
    let typed;

    // Inicializar partículas
    createParticles();
    
    // Poner fecha actual
    setFecha();

    // Manejador del botón inicial (Romper el Sobre)
    btnStart.addEventListener('click', () => {
        // 1. Ocultar Overlay
        introOverlay.style.opacity = '0';
        
        // Habilitar scroll en el cuerpo una vez iniciada la experiencia
        document.body.style.overflowY = 'auto';

        // Iniciar música de fondo suavemente
        if(bgMusic) {
            bgMusic.volume = 0;
            bgMusic.play().then(() => {
                // Fade in
                let vol = 0;
                const interval = setInterval(() => {
                    if (vol < 0.4) {
                        vol += 0.05;
                        bgMusic.volume = vol;
                    } else {
                        clearInterval(interval);
                    }
                }, 200);
            }).catch(e => console.log("Audio autoplay blocked", e));
        }

        // Desvanecer música de fondo si la hubiera, o preparar audio
        if(audio) {
            audio.volume = 0.5; // Ajustar volumen si es necesario
        }

        setTimeout(() => {
            introOverlay.style.display = 'none';
            // 2. Mostrar Papel con animación
            paperContainer.classList.add('visible');
            
            // Habilitar efecto Tilt después de la animación de entrada
            setTimeout(() => {
                // Ajustar transición para suavidad en el tilt
                paperContainer.style.transition = 'transform 0.1s ease-out';
                enableTiltEffect();
            }, 1500);

            // 3. Iniciar Typed.js después de que el papel aparezca
            // Damos un pequeño respiro para que el usuario enfoque el papel
            setTimeout(initTyped, 800);
        }, 1000);
        // 3. Pétalos al hacer click o tocar
    const handlePetal = (x, y) => {
        // Evitar si es sobre botón o enlace
        const el = document.elementFromPoint(x, y);
        if (el && (el.tagName === 'BUTTON' || el.tagName === 'A')) return;
        
        createFallingPetal(x, y);
    };

    document.addEventListener('click', (e) => handlePetal(e.clientX, e.clientY));
    
    // Soporte táctil mejorado para pétalos
    document.addEventListener('touchstart', (e) => {
        // Solo un pétalo por toque para no saturar
        if (e.touches.length > 0) {
             const touch = e.touches[0];
             handlePetal(touch.clientX, touch.clientY);
        }
    }, {passive: true});

    function createFallingPetal(x, y) {
        const petal = document.createElement('div');
        petal.classList.add('petal');
        petal.style.left = `${x}px`;
        petal.style.top = `${y}px`;
        
        // Color aleatorio entre rojos y rosas
        const colors = ['#e63946', '#ffccd5', '#ffb7b2', '#ff4d6d'];
        petal.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        
        // Rotación inicial aleatoria
        petal.style.transform = `rotate(${Math.random() * 360}deg)`;
        
        document.body.appendChild(petal);
        
        setTimeout(() => {
            petal.remove();
        }, 4000); // Duración de la caída
    }
});

    function enableTiltEffect() {
        // Efecto para Mouse (Desktop)
        document.addEventListener('mousemove', (e) => {
            const x = e.clientX / window.innerWidth;
            const y = e.clientY / window.innerHeight;
            
            // Rango de rotación: -2 a 2 grados (muy sutil)
            const rotateY = (x - 0.5) * 4; 
            const rotateX = (0.5 - y) * 4;

            paperContainer.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });

        // Efecto para Giroscopio (Móvil)
        if (window.DeviceOrientationEvent) {
            window.addEventListener('deviceorientation', (event) => {
                if (!event.gamma || !event.beta) return;

                // Gamma: Izquierda/Derecha (-90 a 90)
                // Beta: Adelante/Atrás (-180 a 180)
                
                // Limitamos y suavizamos
                const rotateY = Math.min(Math.max(event.gamma / 5, -10), 10); // Max 10 grados
                const rotateX = Math.min(Math.max((event.beta - 45) / 5, -10), 10); // Centrado en 45 grados (sostener normal)

                paperContainer.style.transform = `rotateX(${-rotateX}deg) rotateY(${rotateY}deg)`;
            });
        }
    }

    function initTyped() {
        typed = new Typed('#typed', {
            stringsElement: '#typed-strings',
            typeSpeed: 50, // Velocidad de escritura (ms por caracter)
            backSpeed: 30, // Velocidad de borrado (si se usara)
            startDelay: 500, // Retraso antes de empezar
            showCursor: true,
            cursorChar: '|', // Cursor clásico
            autoInsertCss: true,
            contentType: 'html', // Permitir HTML (br, b, i) en el texto
            
            // Callback: Antes de empezar a escribir una cadena
            preStringTyped: (arrayPos, self) => {
                playTypingSound();
                scrollToBottom();
            },
            
            // Durante la escritura (para mantener el foco)
            onStringTyped: (arrayPos, self) => {
                scrollToBottom();
            },

            // Callback: Al terminar de escribir TODO
            onComplete: (self) => {
                stopTypingSound();
                // Ocultar cursor para limpieza visual final
                document.querySelector('.typed-cursor').style.display = 'none';
                showSeal();
                scrollToBottom(); // Asegurar ver el sello
            }
        });
    }

    function scrollToBottom() {
        window.scrollTo({
            top: document.body.scrollHeight,
            behavior: 'smooth'
        });
    }

    function playTypingSound() {
        if (audio) {
            // Intentar reproducir. Manejar promesa para evitar errores de autoplay
            const playPromise = audio.play();
            if (playPromise !== undefined) {
                playPromise.catch(error => {
                    console.log("Reproducción de audio bloqueada o fallida:", error);
                });
            }
        }
    }

    function stopTypingSound() {
        if (audio) {
            audio.pause();
            audio.currentTime = 0; // Reiniciar para la próxima (si la hubiera)
        }
    }

    function showSeal() {
        const sealContainer = document.getElementById('container-sello');
        sealContainer.style.opacity = '1';
        sealContainer.style.pointerEvents = 'auto'; // Permitir clicks
        
        // Efecto de corazones al aparecer el sello
        const rect = sealContainer.getBoundingClientRect();
        createHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }

    // Configuración para generar PDF
    document.getElementById('btn-pdf').addEventListener('click', function() {
        const elemento = document.getElementById('carta');
        const btnPdf = document.getElementById('btn-pdf');
        
        // Feedback visual temporal
        const originalText = btnPdf.innerText;
        btnPdf.innerText = "⏳";
        
        const opt = {
            margin:       [0.5, 0.5, 0.5, 0.5], // Top, Left, Bottom, Right
            filename:     'Carta_Para_Ti_Marco_Polo.pdf',
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { 
                scale: 2, 
                useCORS: true,
                letterRendering: true,
                scrollY: 0
            },
            jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
        };
        
        // Generar PDF
        html2pdf().set(opt).from(elemento).save().then(() => {
            btnPdf.innerText = originalText;
        });
    });

    // Función para crear partículas
    function createParticles() {
        const particlesContainer = document.getElementById('particles-js');
        const particleCount = 20; // Número de partículas

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.classList.add('particle');
            
            // Posición aleatoria inicial
            const x = Math.random() * 100;
            const y = Math.random() * 100;
            
            // Tamaño aleatorio
            const size = Math.random() * 5 + 2; // Entre 2px y 7px
            
            // Duración y retraso aleatorios
            const duration = Math.random() * 20 + 10; // Entre 10s y 30s
            const delay = Math.random() * 5;
            
            particle.style.left = `${x}%`;
            particle.style.top = `${y}%`;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.animationDuration = `${duration}s`;
            particle.style.animationDelay = `-${delay}s`; // Negativo para que empiecen ya en movimiento
            
            particlesContainer.appendChild(particle);
        }
    }

    function setFecha() {
        const fechaEl = document.getElementById('fecha-carta');
        const opciones = { year: 'numeric', month: 'long', day: 'numeric' };
        const fecha = new Date().toLocaleDateString('es-ES', opciones);
        fechaEl.textContent = `Perú, ${fecha}`; 
    }

    // --- Efectos Visuales Adicionales ---

    // 1. Rastro de destellos al mover el mouse
    document.addEventListener('mousemove', function(e) {
        if (Math.random() < 0.1) { // No saturar, solo a veces
            createSparkle(e.clientX, e.clientY);
        }
    });

    function createSparkle(x, y) {
        const sparkle = document.createElement('div');
        sparkle.classList.add('sparkle');
        
        // Posición
        sparkle.style.left = `${x}px`;
        sparkle.style.top = `${y}px`;
        
        // Tamaño aleatorio
        const size = Math.random() * 4 + 2;
        sparkle.style.width = `${size}px`;
        sparkle.style.height = `${size}px`;
        
        document.body.appendChild(sparkle);
        
        // Limpiar
        setTimeout(() => {
            sparkle.remove();
        }, 1000);
    }

    // 2. Explosión de corazones
    function createHeartBurst(x, y) {
        const colors = ['#e63946', '#ffb703', '#fb8500', '#8ecae6', '#d4af37'];
        const heartCount = 30;
        
        for (let i = 0; i < heartCount; i++) {
            const heart = document.createElement('div');
            heart.classList.add('heart-burst');
            heart.innerHTML = '❤';
            
            // Posición inicial
            heart.style.left = `${x}px`;
            heart.style.top = `${y}px`;
            
            // Color aleatorio
            heart.style.color = colors[Math.floor(Math.random() * colors.length)];
            
            // Dirección aleatoria
            const angle = Math.random() * 360;
            const distance = Math.random() * 150 + 50;
            const tx = Math.cos(angle * Math.PI / 180) * distance;
            const ty = Math.sin(angle * Math.PI / 180) * distance;
            const rot = Math.random() * 720 - 360; // Rotación loca
            
            // Variables CSS para la animación
            heart.style.setProperty('--tx', `${tx}px`);
            heart.style.setProperty('--ty', `${ty}px`);
            heart.style.setProperty('--rot', `${rot}deg`);
            
            // Tamaño aleatorio
            const scale = Math.random() * 0.5 + 0.8;
            heart.style.transform = `scale(${scale})`;

            document.body.appendChild(heart);
            
            // Limpiar
            setTimeout(() => {
                heart.remove();
            }, 1500);
        }
    }
});

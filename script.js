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
            
            // 3. Iniciar Typed.js después de que el papel aparezca
            // Damos un pequeño respiro para que el usuario enfoque el papel
            setTimeout(initTyped, 800);
        }, 1000);
    });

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
});

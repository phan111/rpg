class InputManager {
    constructor() {
        this.keys = {};
        this.joystick = { x: 0, y: 0 }; // Normalized -1 to 1
        this.actionA = false;
        this.actionB = false;

        this.initKeyboard();
        this.initTouch();
    }

    initKeyboard() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }

    initTouch() {
        const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        if (isTouchDevice) {
            document.getElementById('touch-controls').style.display = 'block';
        }

        const base = document.getElementById('joystick-base');
        const stick = document.getElementById('joystick-stick');
        const zone = document.getElementById('joystick-zone');

        let isDragging = false;
        let baseRect;

        const updateJoystick = (clientX, clientY) => {
            if (!isDragging) return;

            const centerX = baseRect.left + baseRect.width / 2;
            const centerY = baseRect.top + baseRect.height / 2;
            
            let deltaX = clientX - centerX;
            let deltaY = clientY - centerY;
            
            const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
            const maxRadius = baseRect.width / 2;

            if (distance > maxRadius) {
                const ratio = maxRadius / distance;
                deltaX *= ratio;
                deltaY *= ratio;
            }

            stick.style.transform = `translate(calc(-50% + ${deltaX}px), calc(-50% + ${deltaY}px))`;
            
            // Normalize for game engine
            this.joystick.x = deltaX / maxRadius;
            this.joystick.y = deltaY / maxRadius;
        };

        const startDrag = (e) => {
            e.preventDefault();
            isDragging = true;
            baseRect = base.getBoundingClientRect();
            const touch = e.touches ? e.touches[0] : e;
            updateJoystick(touch.clientX, touch.clientY);
        };

        const stopDrag = (e) => {
            e.preventDefault();
            isDragging = false;
            stick.style.transform = `translate(-50%, -50%)`;
            this.joystick.x = 0;
            this.joystick.y = 0;
        };

        const moveDrag = (e) => {
            e.preventDefault();
            if (isDragging) {
                const touch = e.touches ? e.touches[0] : e;
                updateJoystick(touch.clientX, touch.clientY);
            }
        };

        zone.addEventListener('touchstart', startDrag, { passive: false });
        zone.addEventListener('touchmove', moveDrag, { passive: false });
        zone.addEventListener('touchend', stopDrag, { passive: false });
        zone.addEventListener('touchcancel', stopDrag, { passive: false });

        // Action Buttons
        const btnA = document.getElementById('btn-action');
        const btnB = document.getElementById('btn-cancel');

        btnA.addEventListener('touchstart', (e) => { e.preventDefault(); this.actionA = true; });
        btnA.addEventListener('touchend', (e) => { e.preventDefault(); this.actionA = false; });
        
        btnB.addEventListener('touchstart', (e) => { e.preventDefault(); this.actionB = true; });
        btnB.addEventListener('touchend', (e) => { e.preventDefault(); this.actionB = false; });
    }

    getAxisX() {
        let x = 0;
        if (this.keys['ArrowLeft'] || this.keys['KeyA']) x -= 1;
        if (this.keys['ArrowRight'] || this.keys['KeyD']) x += 1;
        
        if (Math.abs(this.joystick.x) > 0.1) x = this.joystick.x;
        return x;
    }

    getAxisY() {
        let y = 0;
        if (this.keys['ArrowUp'] || this.keys['KeyW']) y -= 1;
        if (this.keys['ArrowDown'] || this.keys['KeyS']) y += 1;
        
        if (Math.abs(this.joystick.y) > 0.1) y = this.joystick.y;
        return y;
    }
}

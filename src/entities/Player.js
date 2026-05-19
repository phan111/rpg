class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 48; // Fallback size
        this.height = 48;
        this.speed = 220; // pixels per second
        this.hp = 100;
        this.maxHp = 100;

        // Sprite configuration
        this.image = new Image();
        this.image.src = 'assets/boy/boy_walk_8dir_transparent.png';

        // Adjusted for the new 8-directional 640x640 sprite sheet
        this.cols = 8;
        this.rows = 8;
        this.frameWidth = 0;
        this.frameHeight = 0;

        this.image.onload = () => {
            this.frameWidth = this.image.width / this.cols;
            this.frameHeight = this.image.height / this.rows;
            // Adjust hit box relative to the new frame size
            this.width = this.frameWidth * 0.6;
            this.height = this.frameHeight * 0.7;
        };

        this.direction = 0; // 0=down, 1=left, 2=right, 3=up
        this.frameIndex = 0;
        this.frameTimer = 0;
        this.animSpeed = 0.15; // seconds per frame
        this.isMoving = false;
    }

    update(dt, input, gameMap) {
        let dx = input.getAxisX();
        let dy = input.getAxisY();
        this.isMoving = (dx !== 0 || dy !== 0);

        // Normalize
        if (dx !== 0 && dy !== 0) {
            const length = Math.sqrt(dx * dx + dy * dy);
            dx /= length;
            dy /= length;
        }

        // Determine 8-way direction based on movement vector
        if (dx !== 0 || dy !== 0) {
            const angle = Math.atan2(dy, dx); // -PI to PI
            const deg = angle * 180 / Math.PI;
            
            // Map angle to 8 directions (0 to 7) based on our assumed sprite sheet row order
            if (deg >= -22.5 && deg < 22.5) this.direction = 3; // Right
            else if (deg >= 22.5 && deg < 67.5) this.direction = 7; // Down-Right
            else if (deg >= 67.5 && deg < 112.5) this.direction = 1; // Down
            else if (deg >= 112.5 && deg < 157.5) this.direction = 6; // Down-Left
            else if (deg >= 157.5 || deg < -157.5) this.direction = 2; // Left
            else if (deg >= -157.5 && deg < -112.5) this.direction = 4; // Up-Left
            else if (deg >= -112.5 && deg < -67.5) this.direction = 0; // Up
            else if (deg >= -67.5 && deg < -22.5) this.direction = 5; // Up-Right
        }

        // Animation loop
        if (this.isMoving && this.frameWidth > 0) {
            this.frameTimer += dt;
            if (this.frameTimer >= this.animSpeed) {
                this.frameTimer = 0;
                this.frameIndex = (this.frameIndex + 1) % this.cols;
            }
        } else {
            this.frameIndex = 0; // Stand still frame
            this.frameTimer = 0;
        }

        let nextX = this.x + dx * this.speed * dt;
        let nextY = this.y + dy * this.speed * dt;

        // X collision check
        if (!gameMap.isSolid(nextX, this.y, this.width, this.height)) {
            this.x = nextX;
        }

        // Y collision check
        if (!gameMap.isSolid(this.x, nextY, this.width, this.height)) {
            this.y = nextY;
        }
    }

    draw(ctx) {
        // Draw shadow (an ellipse at the bottom)
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        const bottomY = this.y + this.height - 5;
        ctx.ellipse(this.x + this.width / 2, bottomY, this.width * 0.6, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        if (this.frameWidth === 0) {
            // Unloaded placeholder
            ctx.fillStyle = '#3498db';
            ctx.fillRect(this.x, this.y, this.width, this.height);
            return;
        }

        // Calculate source rectangle from sprite sheet
        const sx = this.frameIndex * this.frameWidth;
        const sy = this.direction * this.frameHeight;

        // Draw image frame
        ctx.drawImage(
            this.image,
            sx, sy, this.frameWidth, this.frameHeight, // Source crop
            this.x - (this.frameWidth - this.width) / 2, // Center visually on collision box
            this.y - (this.frameHeight - this.height), // Match bottom of sprite with bottom of collision box
            this.frameWidth, this.frameHeight // Dest rendering size
        );
    }
}

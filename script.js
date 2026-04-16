/**
 * ILS Collectives - Cinematic 3D Particle Scene
 * Simulates a deep infinite environment with depth haze and anti-gravity floating dust.
 */

const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];
let time = 0;

// Particle configuration
const config = {
    particleCount: 150,
    baseColor: '0, 212, 255', // Neon Blue
    silverColor: '224, 224, 224',
    maxSize: 3,
    minSize: 0.5,
    speedMultiplier: 0.2 // Slow cinematic movement
};

// State for animation sequence
// "start in total darkness → faint blue particles appear → slow energy build-up"
let globalAlpha = 0; 
let animationStage = 0; 

function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
}

window.addEventListener('resize', resize);
resize();

class Particle {
    constructor() {
        this.reset();
        // Randomize initial Z so they don't all start at the same depth
        this.z = Math.random() * 1000;
    }

    reset() {
        this.x = (Math.random() - 0.5) * width * 2; // Spread wider than screen for parallax
        this.y = (Math.random() - 0.5) * height * 2;
        this.z = 1000 + Math.random() * 1000; // Start far away
        
        // Slight drift drift velocities
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.vz = (Math.random() * 1.5 + 0.5) * config.speedMultiplier; // Moving towards camera
        
        // Randomly choose between neon blue and silver
        this.isSilver = Math.random() > 0.8;
        this.baseSize = Math.random() * (config.maxSize - config.minSize) + config.minSize;
        
        // Individual glowing pulse phase
        this.pulsePhase = Math.random() * Math.PI * 2;
        this.pulseSpeed = Math.random() * 0.02 + 0.01;
    }

    update() {
        // Move towards camera (decrease z)
        this.z -= this.vz;
        
        // Anti-gravity drift (move slightly upwards and sideways)
        this.x += this.vx;
        this.y -= this.vy * 0.5; // Upward bias

        // If particle passes camera or goes too far out of bounds, reset
        if (this.z <= 0) {
            this.reset();
        }

        this.pulsePhase += this.pulseSpeed;
    }

    draw() {
        // 3D perspective projection
        const focalLength = 300;
        const scale = focalLength / (focalLength + this.z);
        
        const px = this.x * scale + width / 2;
        const py = this.y * scale + height / 2;
        
        // If outside screen, don't draw
        if (px < 0 || px > width || py < 0 || py > height) return;

        const size = this.baseSize * scale * 5; // Size increases as it gets closer
        
        // Depth fading - particles further away are less opaque
        const depthAlpha = Math.max(0, 1 - (this.z / 2000));
        
        // Pulsing glow effect
        const pulseAlpha = (Math.sin(this.pulsePhase) * 0.3 + 0.7); 
        
        // Calculate final opacity
        const alpha = depthAlpha * pulseAlpha * globalAlpha;
        if (alpha <= 0.01) return;

        const colorStr = this.isSilver ? config.silverColor : config.baseColor;

        // Draw glowing particle
        ctx.beginPath();
        ctx.arc(px, py, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${colorStr}, ${alpha})`;
        ctx.fill();

        // Draw soft bloom around the particle if it's close enough
        if (scale > 0.4) {
            const gradient = ctx.createRadialGradient(px, py, 0, px, py, size * 4);
            gradient.addColorStop(0, `rgba(${colorStr}, ${alpha * 0.5})`);
            gradient.addColorStop(1, `rgba(${colorStr}, 0)`);
            
            ctx.beginPath();
            ctx.arc(px, py, size * 4, 0, Math.PI * 2);
            ctx.fillStyle = gradient;
            ctx.fill();
        }
    }
}

// Initialize particles
for (let i = 0; i < config.particleCount; i++) {
    particles.push(new Particle());
}

// Parallax effect on mouse move (subtle)
let mouseX = 0;
let mouseY = 0;
let targetMouseX = 0;
let targetMouseY = 0;

document.addEventListener('mousemove', (e) => {
    targetMouseX = (e.clientX - width / 2) * 0.05;
    targetMouseY = (e.clientY - height / 2) * 0.05;
});

function animate() {
    // Clear canvas with slight trail effect
    ctx.clearRect(0, 0, width, height);
    
    // Smooth mouse interpolation
    mouseX += (targetMouseX - mouseX) * 0.05;
    mouseY += (targetMouseY - mouseY) * 0.05;

    // Apply global parallax to canvas context
    ctx.save();
    ctx.translate(-mouseX, -mouseY);

    // Sequence timing
    time += 0.016; // Approx 60fps step
    
    // "start in total darkness → faint blue particles appear → slow energy build-up"
    if (time > 1 && time < 4) {
        // Fade in particles smoothly between 1s and 4s
        globalAlpha = (time - 1) / 3;
    } else if (time >= 4) {
        globalAlpha = 1;
    } else {
        globalAlpha = 0;
    }

    particles.forEach(p => {
        p.update();
        p.draw();
    });

    ctx.restore();
    requestAnimationFrame(animate);
}

// Start animation loop
animate();

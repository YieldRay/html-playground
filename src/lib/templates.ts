export interface Template {
  id: string;
  name: string;
  description: string;
  code: string;
}

const REACT_TEMPLATE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>React</title>
  <style>
    body { margin: 24px; font-family: system-ui, sans-serif; }
  </style>
</head>
<body>
  <div id="root"></div>
  <script type="module">
    import { useState } from "react";
    import { createRoot } from "react-dom/client";

    function App() {
      const [count, setCount] = useState<number>(0);
      return (
        <main>
          <h1>Hello, React</h1>
          <p>Count: {count}</p>
          <button onClick={() => setCount(count + 1)}>Increment</button>
        </main>
      );
    }

    createRoot(document.getElementById("root")!).render(<App />);
  </script>
</body>
</html>`;

const CANVAS_TEMPLATE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Canvas</title>
  <style>
    html, body { height: 100%; margin: 0; background: #111; overflow: hidden; }
    canvas { display: block; width: 100%; height: 100%; }
  </style>
</head>
<body>
  <canvas id="canvas"></canvas>
  <script type="module">
    type Point = { x: number; y: number; vx: number; vy: number; radius: number };

    const canvas = document.querySelector<HTMLCanvasElement>("#canvas")!;
    const ctx = canvas.getContext("2d")!;
    let width = 0;
    let height = 0;
    const points: Point[] = [];

    function resize(): void {
      const ratio = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function seed(): void {
      points.length = 0;
      for (let i = 0; i < 36; i++) {
        points.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.6,
          vy: (Math.random() - 0.5) * 0.6,
          radius: 1.5 + Math.random() * 2.5,
        });
      }
    }

    function draw(): void {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#09090b";
      ctx.fillRect(0, 0, width, height);

      for (const point of points) {
        point.x += point.vx;
        point.y += point.vy;
        if (point.x < 0 || point.x > width) point.vx *= -1;
        if (point.y < 0 || point.y > height) point.vy *= -1;
        ctx.beginPath();
        ctx.arc(point.x, point.y, point.radius, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(250, 250, 250, 0.85)";
        ctx.fill();
      }

      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const distance = Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
          if (distance < 120) {
            ctx.strokeStyle = "rgba(250, 250, 250, " + (1 - distance / 120) * 0.35 + ")";
            ctx.beginPath();
            ctx.moveTo(points[i].x, points[i].y);
            ctx.lineTo(points[j].x, points[j].y);
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }

    resize();
    seed();
    window.addEventListener("resize", () => { resize(); seed(); });
    draw();
  </script>
</body>
</html>`;

const CONFETTI_TEMPLATE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Confetti</title>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; font-family: system-ui, sans-serif; }
    button { font: inherit; padding: 8px 14px; cursor: pointer; }
  </style>
</head>
<body>
  <button id="celebrate">Celebrate</button>
  <script type="module">
    import confetti from "canvas-confetti";

    const button = document.querySelector<HTMLButtonElement>("#celebrate")!;
    button.addEventListener("click", () => {
      confetti({ particleCount: 120, spread: 75, origin: { y: 0.65 } });
    });
  </script>
</body>
</html>`;

export const TEMPLATES: Template[] = [
  {
    id: "react",
    name: "React",
    description: "A minimal React component with hooks and TypeScript",
    code: REACT_TEMPLATE,
  },
  {
    id: "canvas",
    name: "Canvas particles",
    description: "Animated canvas scene with no dependencies",
    code: CANVAS_TEMPLATE,
  },
  {
    id: "confetti",
    name: "Confetti",
    description: "Import canvas-confetti from esm.sh",
    code: CONFETTI_TEMPLATE,
  },
];

export const DEFAULT_TEMPLATE = TEMPLATES[0];

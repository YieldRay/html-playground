import type React from "react";

export const initHTML = /* html */ `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
    <style>
      body { scrollbar-gutter: stable; }
    </style>
</head>
<body>
  <button>Click me!</button>
</body>
<script type="module">
  import confetti from "canvas-confetti";
  globalThis.showConfetti = () => { confetti(); console.log("Confetti!"); }
  document.querySelector("button")?.addEventListener("click", globalThis.showConfetti);
</script>
</html>`;

export interface Template {
  name: string;
  description: React.ReactNode;
  code: string;
}

export const HTML_TEMPLATES: Template[] = [
  {
    name: "Basic HTML",
    description: (
      <>
        Source code of <a href="https://example.net">example.net</a>
      </>
    ),
    code: `<!DOCTYPE html>
<html>
<head>
    <title>Example Domain</title>

    <meta charset="utf-8" />
    <meta http-equiv="Content-type" content="text/html; charset=utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style type="text/css">
    body {
        background-color: #f0f0f2;
        margin: 0;
        padding: 0;
        font-family: -apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", "Open Sans", "Helvetica Neue", Helvetica, Arial, sans-serif;
        
    }
    div {
        width: 600px;
        margin: 5em auto;
        padding: 2em;
        background-color: #fdfdff;
        border-radius: 0.5em;
        box-shadow: 2px 3px 7px 2px rgba(0,0,0,0.02);
    }
    a:link, a:visited {
        color: #38488f;
        text-decoration: none;
    }
    @media (max-width: 700px) {
        div {
            margin: 0 auto;
            width: auto;
        }
    }
    </style>    
</head>

<body>
<div>
    <h1>Example Domain</h1>
    <p>This domain is for use in illustrative examples in documents. You may use this
    domain in literature without prior coordination or asking for permission.</p>
    <p><a href="https://www.iana.org/domains/example">More information...</a></p>
</div>
</body>
</html>`,
  },
  {
    name: "React RadixUI",
    description: (
      <>
        React19 with <a href="https://www.radix-ui.com">Radix UI</a>
      </>
    ),
    code: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>React Demo</title>
    <link rel="stylesheet" href="https://esm.sh/@radix-ui/themes/styles.css" />
    <style>
      body {
        padding: 2rem;
        max-width: 28rem;
        margin: auto;
      }
    </style>
  </head>
  <body>
    <div id="root"></div>
  </body>
  <script type="module">
    import React from "react@19";
    import { createRoot } from "react-dom@19/client";
    import { Theme, Flex, Text, Button } from "@radix-ui/themes?deps=react@19";
    import confetti from "canvas-confetti";

    const showConfetti = () => {
      confetti();
      console.log("Confetti!");
    };

    const App: React.FC = () => (
      <Theme>
        <Flex direction="column" gap="2">
          <Text>Hello from Radix Themes :)</Text>
          <Button onClick={showConfetti}>Let's go</Button>
        </Flex>
      </Theme>
    );
    const root = createRoot(document.getElementById("root"));
    root.render(<App />);
  </script>
</html>`,
  },
  {
    name: "Vue NaiveUI",
    description: (
      <>
        Vue3 with <a href="https://naiveui.com">Naive UI</a>
      </>
    ),
    code: `<!DOCTYPE html>
<html lang="en"><head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Vue3 NaiveUI</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module">
import { createApp, ref, defineComponent, h } from 'vue@3'
import { NButton, NResult } from 'naive-ui'
const React = { createElement: h }

const Demo = defineComponent({
  setup() {
    const code = ref(418)
    return () => (
      <NResult
        status={\`\${ code.value }\`}
        title={\`\${ code.value } 我是个杯具\`}
        description="一切尽在不言中"
      >{{
        footer: () => <NButton>接受真相就是这么简单</NButton>
      }}</NResult>
    )
  }
})

createApp(Demo).mount('#app')
</script>
</body></html>`,
  },
  {
    name: "React Motion",
    description: (
      <>
        <a href="https://motion.dev/">Motion</a> with{" "}
        <a href="https://tailwindcss.com/docs/installation/play-cdn">TailwindCSS 4</a>
      </>
    ),
    code: `<!DOCTYPE html>
<html lang="en"><head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>React Demo</title>
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
    <style type="text/tailwindcss">
      @theme {
        --color-clifford: #da373d;
      }
      :root,body,#root {
        height:100%;
        align-content: center;
      }
    </style>
  </head>
  <body>
    <div id="root"></div>
  
  <script type="module">
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { motion } from "motion/react"

function App() {
  return <motion.div
    initial={{ scale: 0.5 }}
    animate={
      {
        scale: 1,
        transition: { duration: 0.6 }
      }
    }
    whileHover={{ scale: 1.1 }}
    whileTap={{ scale: 0.95 }}
    className="mx-auto bg-blue-100 w-16 aspect-square rounded select-none">
    div
  </motion.div>
}

const root = createRoot(document.getElementById("root"));
root.render(<App />);
</script>
</body></html>`,
  },
  {
    name: "Recharts",
    description: (
      <>
        Charting library for React - <a href="https://recharts.org/">Recharts</a>
      </>
    ),
    code: `<!DOCTYPE html>
<html lang="en"><head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>recharts</title>
    <style>
      :root,body,#root{
        height:100%;
      }
    </style>
  </head>
  <body>
    <div id="root"></div>
  
  <script type="module">
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const data = [
  {
    name: 'Page A',
    uv: 4000,
    pv: 2400,
    amt: 2400,
  },
  {
    name: 'Page B',
    uv: 3000,
    pv: 1398,
    amt: 2210,
  },
  {
    name: 'Page C',
    uv: 2000,
    pv: 9800,
    amt: 2290,
  },
  {
    name: 'Page D',
    uv: 2780,
    pv: 3908,
    amt: 2000,
  },
  {
    name: 'Page E',
    uv: 1890,
    pv: 4800,
    amt: 2181,
  },
  {
    name: 'Page F',
    uv: 2390,
    pv: 3800,
    amt: 2500,
  },
  {
    name: 'Page G',
    uv: 3490,
    pv: 4300,
    amt: 2100,
  },
];

function App() {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        width={500}
        height={300}
        data={data}
        margin={{
          top: 5,
          right: 30,
          left: 20,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="pv" stroke="#8884d8" activeDot={{ r: 8 }} />
        <Line type="monotone" dataKey="uv" stroke="#82ca9d" />
      </LineChart>
    </ResponsiveContainer>
  );
}


const root = createRoot(document.getElementById("root"));
root.render(<App />);
</script>
</body></html>`,
  },
  {
    name: "React FlappyBird",
    description: (
      <>
        Port of <a href="https://v0.app/community/flappy-bird-H6d9DNE50jO">FlappyBird</a>
      </>
    ),
    code: `<!DOCTYPE html>
<html lang="en"><head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>FlappyBird</title>
    <script src="https://cdn.tailwindcss.com"></script>
  </head>
  <body>
    <div id="root"></div>
  
  <script type="module">
import { useEffect, useRef, useState, useCallback } from 'react'
import { createRoot } from "react-dom/client";

const GRAVITY = 0.5
const JUMP_STRENGTH = 10
const PIPE_WIDTH = 52
const PIPE_GAP = 150
const PIPE_SPEED = 2
const BIRD_WIDTH = 34
const BIRD_HEIGHT = 24

interface Bird {
  y: number
  velocity: number
  frame: number
}

interface Pipe {
  x: number
  topHeight: number
}

function FlappyBird() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [bird, setBird] = useState<Bird>({ y: 200, velocity: 0, frame: 0 })
  const [pipes, setPipes] = useState<Pipe[]>([])
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [gameStarted, setGameStarted] = useState(false)

  const birdSprites = useRef<HTMLImageElement[]>([])
  const backgroundImage = useRef<HTMLImageElement | null>(null)
  const numberSprites = useRef<HTMLImageElement[]>([])
  const gameOverImage = useRef<HTMLImageElement | null>(null)
  const messageImage = useRef<HTMLImageElement | null>(null)
  const pipeImage = useRef<HTMLImageElement | null>(null)
  const [assetsLoaded, setAssetsLoaded] = useState(false)

  // Audio refs
  const pointSound = useRef<HTMLAudioElement | null>(null)
  const hitSound = useRef<HTMLAudioElement | null>(null)
  const wingSound = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    const birdUrls = [
      'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/yellowbird-downflap-ZExrg9YxRxwFfLXDu6JijpJUQgByX6.png',
      'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/yellowbird-midflap-8mBrx070GYsw2As4Ue9BfQJ5XNMUg3.png',
      'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/yellowbird-upflap-hMo7jE66Ar0TzdbAMTzTMWaEGpTNx2.png'
    ]
    const numberUrls = [
      'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/0-n6uJmiEzXXFf0NDHejRxdna8JdqZ9P.png',
      'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/1-2s71zdNWUSfnqIUbOABB2QJzzbG7fR.png',
      'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/2-QNpaMYRZvP9MgObyqVbxo7wu0MyjYE.png',
      'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/3-6yXb5a7IxZyl8kdXXBatpxq48enb2d.png',
      'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/4-9beOrHBy4QSBLifUwqaLXqbNWfK4Hr.png',
      'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/5-pgAY4wiTYa2Ppho9w3YXtLx3UHryJI.png',
      'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/6-5v6snji9HWY7UpBuqDkKDtck2zED4B.png',
      'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/7-zTxqP8uIOG4OYFtl8x6Dby0mqKfNYo.png',
      'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/8-gkhiN6iBVr2DY7SqrTZIEP7Q3doyo9.png',
      'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/9-PxwOSLzHQAiMeneqctp2q5mzWAv0Kv.png'
    ]
    const backgroundUrl = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/background-day-rvpnF7CJRMdBNqqBc8Zfzz3QpIfkBG.png'
    const gameOverUrl = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/gameover-NwA13AFRtIFat9QoA12T3lpjK76Qza.png'
    const messageUrl = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/message-g1ru4NKF3KrKoFmiVpzR8fwdeLhwNa.png'
    const pipeUrl = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/pipe-green-zrz2zTtoVXaLn6xDqgrNVF9luzjW1B.png'

    const loadImage = (url: string) => new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = reject
      img.src = url
    })

    const loadAudio = (url: string) => new Promise<HTMLAudioElement>((resolve, reject) => {
      const audio = new Audio(url)
      audio.oncanplaythrough = () => resolve(audio)
      audio.onerror = reject
      audio.src = url
    })

    Promise.all([
      ...birdUrls.map(loadImage),
      ...numberUrls.map(loadImage),
      loadImage(backgroundUrl),
      loadImage(gameOverUrl),
      loadImage(messageUrl),
      loadImage(pipeUrl),
      loadAudio('https://hebbkx1anhila5yf.public.blob.vercel-storage.com/point-SdTORahWMlxujnLCoDbujDLHI6KFeC.wav'),
      loadAudio('https://hebbkx1anhila5yf.public.blob.vercel-storage.com/hit-YVMFYQJEgZASG6O3xPWiyiqPtOLygb.wav'),
      loadAudio('https://hebbkx1anhila5yf.public.blob.vercel-storage.com/wing-oOSsspXpVMDc0enrWj4WWLaHVqs6Hk.wav')
    ]).then((loadedAssets) => {
      birdSprites.current = loadedAssets.slice(0, 3) as HTMLImageElement[]
      numberSprites.current = loadedAssets.slice(3, 13) as HTMLImageElement[]
      backgroundImage.current = loadedAssets[13] as HTMLImageElement
      gameOverImage.current = loadedAssets[14] as HTMLImageElement
      messageImage.current = loadedAssets[15] as HTMLImageElement
      pipeImage.current = loadedAssets[16] as HTMLImageElement
      pointSound.current = loadedAssets[17] as HTMLAudioElement
      hitSound.current = loadedAssets[18] as HTMLAudioElement
      wingSound.current = loadedAssets[19] as HTMLAudioElement
      setAssetsLoaded(true)
    })
  }, [])

  const playSound = useCallback((sound: HTMLAudioElement | null) => {
    if (sound && !gameOver) {
      sound.currentTime = 0
      sound.play().catch(error => console.error("Error playing sound:", error))
    }
  }, [gameOver])

  const jump = useCallback(() => {
    if (!gameOver && gameStarted) {
      setBird(prevBird => ({ ...prevBird, velocity: -JUMP_STRENGTH }))
      playSound(wingSound.current)
    } else if (!gameStarted) {
      setGameStarted(true)
    }
  }, [gameOver, gameStarted, playSound])

  const restartGame = useCallback(() => {
    setBird({ y: 200, velocity: 0, frame: 0 })
    setPipes([])
    setScore(0)
    setGameOver(false)
    setGameStarted(true)
  }, [])

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        if (!gameStarted) {
          setGameStarted(true)
        } else if (!gameOver) {
          jump()
        }
      }
    }
    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [jump, gameStarted, gameOver])

  useEffect(() => {
    if (!assetsLoaded) return

    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const gameLoop = setInterval(() => {
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw background
      if (backgroundImage.current) {
        ctx.drawImage(backgroundImage.current, 0, 0, canvas.width, canvas.height)
      }

      if (!gameStarted) {
        // Draw message
        if (messageImage.current) {
          const messageWidth = 184
          const messageHeight = 267
          const messageX = (canvas.width - messageWidth) / 2
          const messageY = (canvas.height - messageHeight) / 2
          ctx.drawImage(messageImage.current, messageX, messageY, messageWidth, messageHeight)
        }
        return
      }

      // Update bird position and animation frame
      setBird(prevBird => ({
        y: prevBird.y + prevBird.velocity,
        velocity: prevBird.velocity + GRAVITY,
        frame: (prevBird.frame + 1) % 3
      }))

      // Move pipes
      setPipes(prevPipes => prevPipes.map(pipe => ({ ...pipe, x: pipe.x - PIPE_SPEED })))

      // Generate new pipes
      if (pipes.length === 0 || pipes[pipes.length - 1].x < canvas.width - 200) {
        const topHeight = Math.random() * (canvas.height - PIPE_GAP - 100) + 50
        setPipes(prevPipes => [...prevPipes, { x: canvas.width, topHeight }])
      }

      // Remove off-screen pipes
      setPipes(prevPipes => prevPipes.filter(pipe => pipe.x + PIPE_WIDTH > 0))

      // Check collisions
      const birdRect = { x: 50, y: bird.y, width: BIRD_WIDTH, height: BIRD_HEIGHT }
      for (const pipe of pipes) {
        const topPipeRect = { x: pipe.x, y: 0, width: PIPE_WIDTH, height: pipe.topHeight }
        const bottomPipeRect = { x: pipe.x, y: pipe.topHeight + PIPE_GAP, width: PIPE_WIDTH, height: canvas.height - pipe.topHeight - PIPE_GAP }

        if (
          birdRect.x < topPipeRect.x + topPipeRect.width &&
          birdRect.x + birdRect.width > topPipeRect.x &&
          birdRect.y < topPipeRect.y + topPipeRect.height &&
          birdRect.y + birdRect.height > topPipeRect.y
        ) {
          setGameOver(true)
          playSound(hitSound.current)
        }

        if (
          birdRect.x < bottomPipeRect.x + bottomPipeRect.width &&
          birdRect.x + birdRect.width > bottomPipeRect.x &&
          birdRect.y < bottomPipeRect.y + bottomPipeRect.height &&
          birdRect.y + birdRect.height > bottomPipeRect.y
        ) {
          setGameOver(true)
          playSound(hitSound.current)
        }
      }

      // Update score
      if (!gameOver && pipes.some(pipe => pipe.x + PIPE_WIDTH < 50 && pipe.x + PIPE_WIDTH >= 48)) {
        setScore(prevScore => prevScore + 1)
        playSound(pointSound.current)
      }

      // Draw pipes
      pipes.forEach(pipe => {
        if (pipeImage.current) {
          // Draw top pipe (flipped vertically)
          ctx.save()
          ctx.scale(1, -1)
          ctx.drawImage(pipeImage.current, pipe.x, -pipe.topHeight, PIPE_WIDTH, 320)
          ctx.restore()

          // Draw bottom pipe
          ctx.drawImage(pipeImage.current, pipe.x, pipe.topHeight + PIPE_GAP, PIPE_WIDTH, 320)
        }
      })

      // Draw bird
      ctx.save()
      ctx.translate(50 + BIRD_WIDTH / 2, bird.y + BIRD_HEIGHT / 2)
      ctx.rotate(Math.min(Math.PI / 4, Math.max(-Math.PI / 4, bird.velocity * 0.1)))
      ctx.drawImage(
        birdSprites.current[bird.frame],
        -BIRD_WIDTH / 2,
        -BIRD_HEIGHT / 2,
        BIRD_WIDTH,
        BIRD_HEIGHT
      )
      ctx.restore()

      // Draw score
      const scoreString = score.toString()
      const digitWidth = 24
      const totalWidth = scoreString.length * digitWidth
      const startX = (canvas.width - totalWidth) / 2
      scoreString.split('').forEach((digit, index) => {
        const digitImage = numberSprites.current[parseInt(digit)]
        if (digitImage) {
          ctx.drawImage(digitImage, startX + index * digitWidth, 20, digitWidth, 36)
        }
      })

      if (bird.y > canvas.height || bird.y < 0) {
        setGameOver(true)
        playSound(hitSound.current)
      }

      if (gameOver) {
        clearInterval(gameLoop)
        if (gameOverImage.current) {
          const gameOverWidth = 192
          const gameOverHeight = 42
          const gameOverX = (canvas.width - gameOverWidth) / 2
          const gameOverY = (canvas.height - gameOverHeight) / 2
          ctx.drawImage(gameOverImage.current, gameOverX, gameOverY, gameOverWidth, gameOverHeight)

          // Draw Restart button
          ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
          ctx.fillRect(canvas.width / 2 - 50, canvas.height / 2 + 50, 100, 40)
          ctx.fillStyle = 'white'
          ctx.font = '20px Arial'
          ctx.fillText('Restart', canvas.width / 2 - 30, canvas.height / 2 + 75)
        }
      }
    }, 1000 / 60) // 60 FPS

    return () => clearInterval(gameLoop)
  }, [bird, pipes, gameOver, score, jump, gameStarted, assetsLoaded, restartGame, playSound])

  const handleCanvasClick = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    if (gameOver) {
      // Check if click is within Restart button area
      if (
        x >= canvas.width / 2 - 50 &&
        x <= canvas.width / 2 + 50 &&
        y >= canvas.height / 2 + 50 &&
        y <= canvas.height / 2 + 90
      ) {
        restartGame()
      }
    } else {
      jump()
    }
  }, [gameOver, jump, restartGame])

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <canvas
        ref={canvasRef}
        width={288}
        height={512}
        className="border border-gray-300"
        onClick={handleCanvasClick}
      />
      <p className="mt-4 text-lg">Press Space to start/jump or click/tap the game area</p>
    </div>
  )
}


const root = createRoot(document.getElementById("root"));
root.render(<FlappyBird />);
</script>

</body></html>`,
  },
];

/**
 * Return html starts with <script> after <head> and slice 150 characters
 */
export function getSnapshotCode(code: string): string {
  const headEndMatch = code.match(/<\/head>/i);

  if (!headEndMatch) {
    return code.slice(0, 150);
  }

  const afterHead = code.slice(headEndMatch.index! + headEndMatch[0].length);
  const scriptMatch = afterHead.match(/<script[^>]*>/i);

  if (!scriptMatch) {
    return code.slice(0, 150);
  }

  const scriptStart = headEndMatch.index! + headEndMatch[0].length + scriptMatch.index!;

  return code.slice(scriptStart, scriptStart + 150);
}

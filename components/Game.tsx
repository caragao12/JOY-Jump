
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Play, RotateCcw, Shield, Coins, Video, Trophy, Loader2 } from 'lucide-react';
import { Button } from './Button';
import { AdManager } from '../ads';
import { 
  GameState, 
  GameEntity, 
  EntityType, 
  Player, 
  Cloud 
} from '../types';
import { 
  CANVAS_WIDTH, 
  CANVAS_HEIGHT, 
  GRAVITY, 
  JUMP_FORCE, 
  GROUND_HEIGHT, 
  INITIAL_SPEED, 
  MAX_SPEED, 
  SPEED_INCREMENT, 
  PLAYER_RADIUS, 
  PLAYER_X_POS, 
  COLOR_SKY, 
  COLOR_GROUND,
  COLOR_GROUND_DARK,
  COLOR_PLAYER,
  COLOR_PLAYER_BORDER,
  COLOR_OBSTACLE,
  COLOR_COIN,
  COLOR_SHIELD,
  MIN_OBSTACLE_GAP,
  STORAGE_HIGH_SCORE
} from '../constants';

export const Game: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  
  // React State for UI
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [score, setScore] = useState(0);
  const [coinCount, setCoinCount] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [showRevive, setShowRevive] = useState(true);
  const [isAdLoading, setIsAdLoading] = useState(false);

  // Mutable Game State (Refs for performance in loop)
  const gameSpeed = useRef(INITIAL_SPEED);
  const frameCount = useRef(0);
  const scoreRef = useRef(0);
  const entities = useRef<GameEntity[]>([]);
  const clouds = useRef<Cloud[]>([]);
  
  const player = useRef<Player>({
    y: CANVAS_HEIGHT - GROUND_HEIGHT - PLAYER_RADIUS,
    dy: 0,
    r: PLAYER_RADIUS,
    isGrounded: true,
    hasShield: false,
    doubleCoinsTimer: 0
  });

  // Sound effects (Mocked for browser compatibility without loading external files)
  const playSound = (type: 'jump' | 'collect' | 'hit' | 'powerup') => {
    // In a real app, use AudioContext here.
    // console.log(`Playing sound: ${type}`);
  };

  // --- Initialization ---
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_HIGH_SCORE);
    if (saved) setHighScore(parseInt(saved, 10));
    initClouds();
    AdManager.init(); // Initialize Ads
  }, []);

  const initClouds = () => {
    clouds.current = Array.from({ length: 5 }).map(() => ({
      x: Math.random() * CANVAS_WIDTH,
      y: Math.random() * (CANVAS_HEIGHT / 2),
      speed: 0.5 + Math.random() * 0.5,
      scale: 0.5 + Math.random() * 0.5
    }));
  };

  const resetGame = (keepScore = false) => {
    player.current = {
      y: CANVAS_HEIGHT - GROUND_HEIGHT - PLAYER_RADIUS,
      dy: 0,
      r: PLAYER_RADIUS,
      isGrounded: true,
      hasShield: false,
      doubleCoinsTimer: 0
    };
    
    gameSpeed.current = INITIAL_SPEED;
    frameCount.current = 0;
    
    if (!keepScore) {
      scoreRef.current = 0;
      setScore(0);
      setCoinCount(0);
      setShowRevive(true);
      entities.current = [];
    } else {
      // Clear obstacles specifically in the visible area to give player a breather
      entities.current = entities.current.filter(e => e.x > CANVAS_WIDTH);
    }
  };

  const startGame = () => {
    resetGame();
    setGameState(GameState.PLAYING);
  };

  const reviveGame = async () => {
    setIsAdLoading(true);
    
    // Call the Ad Manager to show a rewarded video
    const success = await AdManager.showRewardedVideo();
    
    setIsAdLoading(false);

    if (success) {
      // Ad watched successfully
      setGameState(GameState.PLAYING);
      setShowRevive(false); // Only one revive per run
      
      // Give bonuses
      player.current.hasShield = true; // Temporary invincibility
      
      // Clear screen of dangers immediately
      entities.current = [];
      
      // Reset player position safely
      player.current.y = CANVAS_HEIGHT - GROUND_HEIGHT - PLAYER_RADIUS;
      player.current.dy = 0;
    }
  };

  // --- Game Loop Helpers ---

  const spawnEntity = () => {
    // Check if we can spawn (gap check)
    const lastEntity = entities.current[entities.current.length - 1];
    if (lastEntity && CANVAS_WIDTH - (lastEntity.x + lastEntity.w) < MIN_OBSTACLE_GAP) {
      return;
    }

    const rand = Math.random();
    
    // Spawn Obstacle
    if (rand < 0.02 + (gameSpeed.current * 0.0005)) { // Chance increases slightly with speed
      const isTall = Math.random() > 0.5;
      const height = isTall ? 60 : 40;
      const width = 40;
      
      entities.current.push({
        id: Date.now() + Math.random(),
        type: EntityType.OBSTACLE,
        x: CANVAS_WIDTH,
        y: CANVAS_HEIGHT - GROUND_HEIGHT - height,
        w: width,
        h: height,
        markedForDeletion: false
      });
    } 
    // Spawn Coin
    else if (rand < 0.05) {
      // Coins can fly or be on ground
      const isFlying = Math.random() > 0.7;
      const y = isFlying 
        ? CANVAS_HEIGHT - GROUND_HEIGHT - 100 
        : CANVAS_HEIGHT - GROUND_HEIGHT - 30;

      entities.current.push({
        id: Date.now() + Math.random(),
        type: EntityType.COIN,
        x: CANVAS_WIDTH,
        y: y,
        w: 20,
        h: 20,
        markedForDeletion: false
      });
    }
    // Spawn Powerup
    else if (rand < 0.052) {
       const isShield = Math.random() > 0.5;
       entities.current.push({
        id: Date.now() + Math.random(),
        type: isShield ? EntityType.POWERUP_SHIELD : EntityType.POWERUP_DOUBLE,
        x: CANVAS_WIDTH,
        y: CANVAS_HEIGHT - GROUND_HEIGHT - 120, // Always flying
        w: 25,
        h: 25,
        markedForDeletion: false
       });
    }
  };

  const updatePhysics = () => {
    // Player Gravity
    player.current.dy += GRAVITY;
    player.current.y += player.current.dy;

    // Ground Collision
    if (player.current.y + player.current.r >= CANVAS_HEIGHT - GROUND_HEIGHT) {
      player.current.y = CANVAS_HEIGHT - GROUND_HEIGHT - player.current.r;
      player.current.dy = 0;
      player.current.isGrounded = true;
    } else {
      player.current.isGrounded = false;
    }

    // Timers
    if (player.current.doubleCoinsTimer > 0) {
      player.current.doubleCoinsTimer--;
    }

    // Speed up
    if (gameSpeed.current < MAX_SPEED) {
      gameSpeed.current += SPEED_INCREMENT;
    }

    // Update Entities
    entities.current.forEach(entity => {
      entity.x -= gameSpeed.current;
      if (entity.x + entity.w < 0) {
        entity.markedForDeletion = true;
        // Score for passing obstacle
        if (entity.type === EntityType.OBSTACLE) {
          scoreRef.current += 1;
          setScore(s => s + 1);
        }
      }
    });

    // Clean up
    entities.current = entities.current.filter(e => !e.markedForDeletion);
    
    // Move Clouds
    clouds.current.forEach(cloud => {
      cloud.x -= cloud.speed;
      if (cloud.x + (100 * cloud.scale) < 0) {
        cloud.x = CANVAS_WIDTH;
        cloud.y = Math.random() * (CANVAS_HEIGHT / 2);
      }
    });
  };

  const checkCollisions = () => {
    const p = player.current;
    
    // Simple circle vs rect/circle collision approximation
    // Reduce hitbox slightly to be forgiving
    const hitBoxRadius = p.r * 0.8; 

    for (const entity of entities.current) {
      // Determine center of entity
      const entCenterX = entity.x + entity.w / 2;
      const entCenterY = entity.y + entity.h / 2;
      
      // Distance calculation
      const dx = PLAYER_X_POS - entCenterX;
      const dy = (p.y + p.r) - (p.r) - entCenterY; // Adjust for player center
      const distance = Math.sqrt(dx * dx + dy * dy);

      // Collision Threshold (radius + entity half-width approx)
      const threshold = hitBoxRadius + (entity.w / 2);

      if (distance < threshold) {
        if (entity.type === EntityType.OBSTACLE) {
          if (p.hasShield) {
            p.hasShield = false;
            entity.markedForDeletion = true; // Destroy obstacle
            playSound('hit');
          } else {
            handleGameOver();
          }
        } else if (entity.type === EntityType.COIN) {
          entity.markedForDeletion = true;
          const value = p.doubleCoinsTimer > 0 ? 2 : 1;
          setCoinCount(c => c + value);
          // Reward: Small speed boost or score boost
          scoreRef.current += 10; 
          setScore(s => s + 10);
          playSound('collect');
        } else if (entity.type === EntityType.POWERUP_SHIELD) {
          entity.markedForDeletion = true;
          p.hasShield = true;
          playSound('powerup');
        } else if (entity.type === EntityType.POWERUP_DOUBLE) {
          entity.markedForDeletion = true;
          p.doubleCoinsTimer = 300; // 5 seconds at 60fps
          playSound('powerup');
        }
      }
    }
  };

  const handleGameOver = () => {
    setGameState(GameState.GAME_OVER);
    playSound('hit');
    if (scoreRef.current > highScore) {
      setHighScore(scoreRef.current);
      localStorage.setItem(STORAGE_HIGH_SCORE, scoreRef.current.toString());
    }
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    // Clear
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Background (Sky)
    ctx.fillStyle = COLOR_SKY;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    clouds.current.forEach(cloud => {
      ctx.beginPath();
      // Simple cloud shape
      ctx.arc(cloud.x, cloud.y, 30 * cloud.scale, 0, Math.PI * 2);
      ctx.arc(cloud.x + 25 * cloud.scale, cloud.y - 10 * cloud.scale, 35 * cloud.scale, 0, Math.PI * 2);
      ctx.arc(cloud.x + 50 * cloud.scale, cloud.y, 30 * cloud.scale, 0, Math.PI * 2);
      ctx.fill();
    });

    // Ground
    ctx.fillStyle = COLOR_GROUND;
    ctx.fillRect(0, CANVAS_HEIGHT - GROUND_HEIGHT, CANVAS_WIDTH, GROUND_HEIGHT);
    // Ground Grass Detail
    ctx.fillStyle = COLOR_GROUND_DARK;
    ctx.fillRect(0, CANVAS_HEIGHT - GROUND_HEIGHT, CANVAS_WIDTH, 10);

    // Entities
    entities.current.forEach(entity => {
      if (entity.type === EntityType.OBSTACLE) {
        ctx.fillStyle = COLOR_OBSTACLE;
        // Draw Obstacle (Rounded Rect)
        ctx.beginPath();
        ctx.roundRect(entity.x, entity.y, entity.w, entity.h, 5);
        ctx.fill();
        // Decorate
        ctx.fillStyle = 'rgba(0,0,0,0.1)';
        ctx.beginPath();
        ctx.roundRect(entity.x + 5, entity.y + 5, entity.w - 10, entity.h - 10, 2);
        ctx.fill();
      } else if (entity.type === EntityType.COIN) {
        ctx.fillStyle = COLOR_COIN;
        ctx.beginPath();
        ctx.arc(entity.x + entity.w/2, entity.y + entity.h/2, entity.w/2, 0, Math.PI * 2);
        ctx.fill();
        // Inner ring
        ctx.strokeStyle = '#F9A825';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Shine
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(entity.x + entity.w/2 - 3, entity.y + entity.h/2 - 3, 3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Powerups
        ctx.fillStyle = entity.type === EntityType.POWERUP_SHIELD ? '#29B6F6' : '#AB47BC';
        ctx.beginPath();
        ctx.arc(entity.x + entity.w/2, entity.y + entity.h/2, entity.w/2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'white';
        ctx.font = '12px Fredoka';
        ctx.fillText(entity.type === EntityType.POWERUP_SHIELD ? 'S' : '2x', entity.x + 6, entity.y + 17);
      }
    });

    // Player
    const p = player.current;
    
    // Shield Bubble
    if (p.hasShield) {
      ctx.strokeStyle = COLOR_SHIELD;
      ctx.fillStyle = 'rgba(64, 196, 255, 0.2)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(PLAYER_X_POS, p.y + p.r, p.r + 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fill();
    }

    // Ball Body
    ctx.fillStyle = COLOR_PLAYER;
    ctx.beginPath();
    ctx.arc(PLAYER_X_POS, p.y + p.r, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLOR_PLAYER_BORDER;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Face (Cute)
    ctx.fillStyle = '#3E2723';
    // Eyes
    if (gameState === GameState.GAME_OVER) {
       // X eyes
       ctx.lineWidth = 2;
       ctx.beginPath();
       ctx.moveTo(PLAYER_X_POS + 5, p.y + p.r - 5);
       ctx.lineTo(PLAYER_X_POS + 13, p.y + p.r - 13);
       ctx.moveTo(PLAYER_X_POS + 13, p.y + p.r - 5);
       ctx.lineTo(PLAYER_X_POS + 5, p.y + p.r - 13);
       ctx.stroke();
    } else {
      // Normal eyes
      ctx.beginPath();
      ctx.arc(PLAYER_X_POS + 8, p.y + p.r - 5, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // Left eye (always open)
    ctx.beginPath();
    ctx.arc(PLAYER_X_POS - 8, p.y + p.r - 5, 3, 0, Math.PI * 2);
    ctx.fill();

    // Mouth
    ctx.beginPath();
    if (gameState === GameState.GAME_OVER) {
       ctx.arc(PLAYER_X_POS, p.y + p.r + 10, 5, Math.PI, 0); // Frown
    } else if (p.dy < 0) {
       ctx.arc(PLAYER_X_POS, p.y + p.r + 5, 6, 0, Math.PI * 2); // Open mouth 'O'
    } else {
       ctx.arc(PLAYER_X_POS, p.y + p.r + 2, 8, 0.2, Math.PI - 0.2); // Smile
    }
    ctx.stroke();
  };

  const handleInput = useCallback(() => {
    if (gameState === GameState.PLAYING && player.current.isGrounded) {
      player.current.dy = JUMP_FORCE;
      player.current.isGrounded = false;
      playSound('jump');
    }
  }, [gameState]);

  // Main Loop
  const loop = useCallback(() => {
    if (gameState === GameState.PLAYING) {
      frameCount.current++;
      spawnEntity();
      updatePhysics();
      checkCollisions();
    }

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) draw(ctx);
    }

    requestRef.current = requestAnimationFrame(loop);
  }, [gameState]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [loop]);

  // Input Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') handleInput();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleInput]);

  return (
    <div className="relative w-full max-w-[800px] aspect-[16/9] mx-auto bg-slate-800 rounded-xl overflow-hidden shadow-2xl ring-4 ring-slate-900/50 select-none">
      
      {/* Canvas Layer */}
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="w-full h-full block cursor-pointer"
        onMouseDown={handleInput}
        onTouchStart={(e) => {
          e.preventDefault(); // prevent scroll
          handleInput();
        }}
      />

      {/* --- HUD Layer --- */}
      <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-start pointer-events-none">
        <div className="flex flex-col gap-2">
           <div className="bg-white/90 backdrop-blur text-slate-800 px-4 py-2 rounded-full font-bold shadow-md flex items-center gap-2">
              <Trophy size={20} className="text-yellow-600" />
              <span>Score: {Math.floor(score)}</span>
           </div>
           {highScore > 0 && (
             <div className="bg-black/30 text-white px-3 py-1 rounded-full text-sm font-semibold self-start">
               Best: {highScore}
             </div>
           )}
        </div>

        <div className="flex gap-2">
           {player.current.hasShield && (
             <div className="bg-blue-400 text-white p-2 rounded-full shadow-lg animate-pulse">
               <Shield size={24} />
             </div>
           )}
           {player.current.doubleCoinsTimer > 0 && (
             <div className="bg-purple-500 text-white p-2 rounded-full shadow-lg animate-pulse">
               <span className="font-bold text-xl">2x</span>
             </div>
           )}
           <div className="bg-yellow-400 text-yellow-900 px-4 py-2 rounded-full font-bold shadow-md flex items-center gap-2">
              <Coins size={20} />
              <span>{coinCount}</span>
           </div>
        </div>
      </div>

      {/* --- Menus --- */}
      
      {/* Start Screen */}
      {gameState === GameState.MENU && (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 z-10">
          <div className="bg-white p-8 rounded-3xl shadow-2xl max-w-md w-full animate-bounce-in transform transition-all">
             <h1 className="text-4xl font-black text-sky-500 mb-2 drop-shadow-sm">Ball Jump Joy</h1>
             <p className="text-slate-500 mb-6 font-semibold">Avoid obstacles, collect coins!</p>
             
             <div className="flex justify-center mb-6">
                <div className="w-16 h-16 bg-yellow-400 rounded-full border-4 border-yellow-600 flex items-center justify-center text-2xl shadow-lg relative">
                  <div className="absolute top-4 left-4 w-2 h-2 bg-black rounded-full"></div>
                  <div className="absolute top-4 right-4 w-2 h-2 bg-black rounded-full"></div>
                  <div className="absolute bottom-4 w-6 h-3 border-b-2 border-black rounded-full"></div>
                </div>
             </div>

             <Button onClick={startGame} className="w-full flex items-center justify-center gap-2 mb-4">
               <Play size={24} fill="currentColor" /> START GAME
             </Button>

             <p className="text-xs text-slate-400 mt-4">Tap screen or Spacebar to Jump</p>
          </div>
        </div>
      )}

      {/* Game Over Screen */}
      {gameState === GameState.GAME_OVER && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-20">
          <div className="bg-white p-6 rounded-3xl shadow-2xl max-w-sm w-full text-center">
             <h2 className="text-3xl font-bold text-slate-800 mb-1">Game Over!</h2>
             <div className="text-5xl font-black text-sky-500 my-4">{Math.floor(score)}</div>
             
             <div className="flex justify-center gap-8 mb-6 text-slate-600 font-semibold">
                <div className="flex flex-col items-center">
                  <span className="text-xs uppercase tracking-wider">Coins</span>
                  <div className="flex items-center gap-1">
                    <Coins size={16} className="text-yellow-500" /> {coinCount}
                  </div>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-xs uppercase tracking-wider">Best</span>
                  <div className="flex items-center gap-1">
                     <Trophy size={16} className="text-yellow-600" /> {Math.max(score, highScore)}
                  </div>
                </div>
             </div>

             <div className="space-y-3">
               {showRevive && (
                 <Button 
                   onClick={reviveGame} 
                   disabled={isAdLoading}
                   variant="accent" 
                   className="w-full flex items-center justify-center gap-2 text-sm py-2"
                 >
                   {isAdLoading ? (
                     <Loader2 className="animate-spin" size={20} />
                   ) : (
                     <Video size={20} />
                   )}
                   {isAdLoading ? 'LOADING AD...' : 'WATCH AD TO REVIVE'}
                 </Button>
               )}
               
               <Button onClick={() => startGame()} variant="primary" className="w-full flex items-center justify-center gap-2">
                 <RotateCcw size={20} /> PLAY AGAIN
               </Button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
  REVIVE_COUNTDOWN = 'REVIVE_COUNTDOWN'
}

export enum EntityType {
  OBSTACLE = 'OBSTACLE',
  COIN = 'COIN',
  POWERUP_SHIELD = 'POWERUP_SHIELD',
  POWERUP_DOUBLE = 'POWERUP_DOUBLE'
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Circle {
  x: number;
  y: number;
  r: number;
}

export interface GameEntity {
  id: number;
  type: EntityType;
  x: number;
  y: number;
  w: number; // width or radius * 2
  h: number; // height or radius * 2
  markedForDeletion: boolean;
}

export interface Player {
  y: number;
  dy: number; // vertical velocity
  r: number;  // radius
  isGrounded: boolean;
  hasShield: boolean;
  doubleCoinsTimer: number; // frames remaining
}

export interface Cloud {
  x: number;
  y: number;
  speed: number;
  scale: number;
}
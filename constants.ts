export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 450;

// Physics
export const GRAVITY = 0.6;
export const JUMP_FORCE = -11;
export const GROUND_HEIGHT = 50;

// Game Speed
export const INITIAL_SPEED = 5;
export const MAX_SPEED = 12;
export const SPEED_INCREMENT = 0.001; // Speed increase per frame

// Player
export const PLAYER_RADIUS = 20;
export const PLAYER_X_POS = 100;

// Spawning
export const MIN_OBSTACLE_GAP = 300; // Minimum distance between obstacles
export const OBSTACLE_CHANCE = 0.02; // Chance per frame to try spawning
export const COIN_CHANCE = 0.03;
export const POWERUP_CHANCE = 0.002;

// Colors
export const COLOR_SKY = '#87CEEB';
export const COLOR_GROUND = '#8BC34A';
export const COLOR_GROUND_DARK = '#689F38';
export const COLOR_PLAYER = '#FFEB3B';
export const COLOR_PLAYER_BORDER = '#FBC02D';
export const COLOR_OBSTACLE = '#FF7043';
export const COLOR_COIN = '#FFD700';
export const COLOR_SHIELD = 'rgba(64, 196, 255, 0.5)';

// Storage Keys
export const STORAGE_HIGH_SCORE = 'ball-jump-joy-highscore';
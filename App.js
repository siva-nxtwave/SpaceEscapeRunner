import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, StatusBar, Dimensions, LayoutAnimation, Platform, UIManager } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Enable smooth layout transitions for Android devices
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SHIP_WIDTH = 70;
const SHIP_HEIGHT = 90;
const ASTEROID_SIZE = 46;
const SHIP_Y_POSITION = SCREEN_HEIGHT - 250; 

export default function App() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [shipPosition, setShipPosition] = useState(0);
  const [gameActive, setGameActive] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  
  const [asteroidX, setAsteroidX] = useState(Math.random() * (SCREEN_WIDTH - ASTEROID_SIZE));
  const [asteroidY, setAsteroidY] = useState(-ASTEROID_SIZE);

  const gameLoopRef = useRef(null);

  useEffect(() => {
    loadHighScore();
  }, []);

  const loadHighScore = async () => {
    try {
      const savedValue = await AsyncStorage.getItem('space_runner_highscore');
      if (savedValue !== null) setHighScore(parseInt(savedValue, 10));
    } catch (e) { console.log(e); }
  };

  const saveHighScore = async (finalScore) => {
    try {
      if (finalScore > highScore) {
        setHighScore(finalScore);
        await AsyncStorage.setItem('space_runner_highscore', finalScore.toString());
      }
    } catch (e) { console.log(e); }
  };

  const getAbsoluteShipX = () => {
    return (SCREEN_WIDTH / 2) + shipPosition - (SHIP_WIDTH / 2);
  };

  useEffect(() => {
    if (gameActive && !gameOver) {
      gameLoopRef.current = setInterval(() => {
        let currentAsteroidY = 0;

        setAsteroidY((prevY) => {
          currentAsteroidY = prevY + 9; // Slightly faster for gameplay excitement
          return currentAsteroidY;
        });

        const absoluteShipX = getAbsoluteShipX();
        
        const hasCollided = 
          asteroidX < absoluteShipX + SHIP_WIDTH &&
          asteroidX + ASTEROID_SIZE > absoluteShipX &&
          currentAsteroidY < SHIP_Y_POSITION + SHIP_HEIGHT &&
          currentAsteroidY + ASTEROID_SIZE > SHIP_Y_POSITION;

        if (hasCollided) {
          setGameOver(true);
          setGameActive(false);
          clearInterval(gameLoopRef.current);
          saveHighScore(score);
          return;
        }

        if (currentAsteroidY > SCREEN_HEIGHT) {
          setAsteroidX(Math.random() * (SCREEN_WIDTH - ASTEROID_SIZE));
          setAsteroidY(-ASTEROID_SIZE);
          setScore((prevScore) => prevScore + 1);
        }
      }, 16);
    }
    return () => clearInterval(gameLoopRef.current);
  }, [gameActive, gameOver, asteroidX, shipPosition, score]);

  // Smooth side-to-side animation controller
  const moveShip = (direction) => {
    if (gameOver) return;
    const moveAmount = 45;
    const maxRange = (SCREEN_WIDTH - SHIP_WIDTH) / 2;

    // Configures the upcoming state change to slide smoothly over 150 milliseconds
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

    if (direction === 'LEFT') {
      setShipPosition((prev) => {
        const nextPos = prev - moveAmount;
        return nextPos < -maxRange ? -maxRange : nextPos;
      });
    } else if (direction === 'RIGHT') {
      setShipPosition((prev) => {
        const nextPos = prev + moveAmount;
        return nextPos > maxRange ? maxRange : nextPos;
      });
    }
  };

  const handleStartGame = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
    setScore(0);
    setShipPosition(0);
    setAsteroidX(Math.random() * (SCREEN_WIDTH - ASTEROID_SIZE));
    setAsteroidY(-ASTEROID_SIZE);
    setGameOver(false);
    setGameActive(true);
  };

  return (
    <LinearGradient colors={['#050510', '#0b0b26', '#160926']} style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* --- ENHANCED ASTEROID --- */}
      {gameActive && !gameOver && (
        <View style={[styles.asteroidContainer, { left: asteroidX, top: asteroidY }]}>
          <View style={styles.asteroidBody}>
            <View style={styles.crater1} />
            <View style={styles.crater2} />
          </View>
        </View>
      )}

      <View style={styles.headerContainer}>
        <Text style={styles.titleText}>SPACE ESCAPE</Text>
        <Text style={styles.subtitleText}>RUNNER</Text>
      </View>

      {/* --- SCOREBOARD --- */}
      <View style={styles.scoreBoardRow}>
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreLabel}>SCORE</Text>
          <Text style={styles.scoreNumber}>{score}</Text>
        </View>
        <View style={[styles.scoreContainer, styles.highScoreBorder]}>
          <Text style={styles.scoreLabel}>BEST</Text>
          <Text style={[styles.scoreNumber, styles.highScoreText]}>{highScore}</Text>
        </View>
      </View>

      {/* --- INTERACTIVE STATS OVERLAYS --- */}
      {!gameActive && !gameOver && (
        <View style={styles.messageBox}>
          <Text style={styles.messageText}>READY PILOT?</Text>
        </View>
      )}

      {gameOver && (
        <View style={styles.gameOverBox}>
          <Text style={styles.gameOverText}>GAME OVER</Text>
          <Text style={styles.finalScoreLabel}>YOU SCORED</Text>
          <Text style={styles.finalScoreNumber}>{score}</Text>
          {score >= highScore && score > 0 && (
            <Text style={styles.newRecordText}>✨ NEW RECORD SET ✨</Text>
          )}
        </View>
      )}

      {/* --- DETAILED SPACESHIP --- */}
      <View style={[styles.shipContainer, { top: SHIP_Y_POSITION, transform: [{ translateX: shipPosition }] }]}>
        <View style={styles.leftFin} />
        <View style={styles.bodyColumn}>
          <View style={styles.noseConeApex} />
          <View style={styles.shipCoreHull}>
            <View style={styles.neonCockpitShield} />
          </View>
          <View style={styles.plasmaThrusterFlame} />
        </View>
        <View style={styles.rightFin} />
      </View>

      {/* --- CONTROLS --- */}
      <View style={styles.controlsContainer}>
        <TouchableOpacity style={styles.controlButton} onPress={() => moveShip('LEFT')}>
          <Text style={styles.controlButtonText}>◀</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlButton} onPress={() => moveShip('RIGHT')}>
          <Text style={styles.controlButtonText}>▶</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.actionButton} onPress={handleStartGame}>
        <Text style={styles.actionButtonText}>{gameOver ? "RESTART MISSION" : "LAUNCH SHIP"}</Text>
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 40, // Reduced padding to bring elements back onto the screen
  },
  headerContainer: {
    alignItems: 'center',
    marginTop: 20,
    width: '90%', // Bounds the header width safely
  },
  titleText: {
    fontSize: 32, // Reduced slightly from 38 to prevent text cutoff
    fontWeight: '900',
    color: '#00ffff',
    letterSpacing: 4, // Reduced slightly to save horizontal space
    textAlign: 'center',
    textShadowColor: 'rgba(0, 255, 255, 0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  subtitleText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 8,
    marginTop: -2,
    opacity: 0.8,
    textAlign: 'center',
  },
  scoreBoardRow: {
    flexDirection: 'row',
    width: '85%',
    justifyContent: 'space-between',
    zIndex: 10,
    marginTop: 10,
  },
  scoreContainer: {
    alignItems: 'center',
    backgroundColor: 'rgba(21, 21, 40, 0.75)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(51, 51, 92, 0.5)',
    minWidth: 120,
  },
  highScoreBorder: {
    borderColor: 'rgba(255, 170, 0, 0.6)',
  },
  scoreLabel: {
    fontSize: 10,
    color: '#8a8ab0',
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 2,
  },
  scoreNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  highScoreText: {
    color: '#ffaa00',
  },
  messageBox: {
    height: 80,
    justifyContent: 'center',
  },
  messageText: {
    color: 'rgba(138, 138, 176, 0.8)',
    fontSize: 16,
    letterSpacing: 6,
    fontWeight: '600',
  },
  gameOverBox: {
    alignItems: 'center',
    backgroundColor: 'rgba(27, 12, 27, 0.9)',
    padding: 20,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#ff0055',
    width: '80%',
    zIndex: 15,
    shadowColor: '#ff0055',
    shadowRadius: 20,
    shadowOpacity: 0.4,
  },
  gameOverText: {
    color: '#ff0055',
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 3,
    marginBottom: 5,
  },
  finalScoreLabel: {
    color: '#8a8ab0',
    fontSize: 11,
    letterSpacing: 1,
  },
  finalScoreNumber: {
    color: '#ffffff',
    fontSize: 36,
    fontWeight: 'bold',
  },
  newRecordText: {
    color: '#ffaa00',
    fontWeight: 'bold',
    marginTop: 10,
    fontSize: 13,
    letterSpacing: 2,
  },
  asteroidContainer: {
    position: 'absolute',
    width: ASTEROID_SIZE,
    height: ASTEROID_SIZE,
  },
  asteroidBody: {
    width: '100%',
    height: '100%',
    backgroundColor: '#524b44',
    borderRadius: 23,
    borderWidth: 2,
    borderColor: '#73695e',
    position: 'relative',
    overflow: 'hidden',
  },
  crater1: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#3b3631',
    top: 6,
    left: 8,
  },
  crater2: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#3b3631',
    bottom: 8,
    right: 6,
  },

  // FIX: Added 'left' layout calculation to perfectly center the absolute ship container
  shipContainer: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: SHIP_HEIGHT,
    width: SHIP_WIDTH,
    left: (SCREEN_WIDTH - SHIP_WIDTH) / 2, 
  },
  bodyColumn: {
    alignItems: 'center',
    zIndex: 5,
  },
  noseConeApex: {
    width: 0,
    height: 0,
    borderStyle: 'solid',
    borderLeftWidth: 15,
    borderRightWidth: 15,
    borderBottomWidth: 25,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#00ffff',
  },
  shipCoreHull: {
    width: 30,
    height: 45,
    backgroundColor: '#e6effa',
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  neonCockpitShield: {
    width: 14,
    height: 22,
    backgroundColor: '#00ffff',
    borderRadius: 7,
    opacity: 0.8,
    borderWidth: 1,
    borderColor: '#ffffff',
  },
  leftFin: {
    width: 0,
    height: 0,
    borderStyle: 'solid',
    borderLeftWidth: 20,
    borderTopWidth: 50,
    borderLeftColor: 'transparent',
    borderTopColor: '#ff0055',
    marginRight: -5,
  },
  rightFin: {
    width: 0,
    height: 0,
    borderStyle: 'solid',
    borderRightWidth: 20,
    borderTopWidth: 50,
    borderRightColor: 'transparent',
    borderTopColor: '#ff0055',
    marginLeft: -5,
  },
  plasmaThrusterFlame: {
    width: 18,
    height: 12,
    backgroundColor: '#ff3700',
    borderBottomLeftRadius: 9,
    borderBottomRightRadius: 9,
    shadowColor: '#ffaa00',
    shadowRadius: 8,
    shadowOpacity: 0.9,
  },

  // FIXED CONTROLS AND ACTION BUTTON CONTAINERS
  controlsContainer: {
    flexDirection: 'row',
    width: '85%',
    justifyContent: 'space-between',
    marginBottom: 10, // Added margin to group controls nicely above the launch button
  },
  controlButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    width: '46%',
    alignItems: 'center',
  },
  controlButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 20,
  },
  actionButton: {
    backgroundColor: '#00ffff',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 30,
    shadowColor: '#00ffff',
    shadowRadius: 15,
    shadowOpacity: 0.4,
    marginBottom: 10, // Ensures it stays above device navigation bars
  },
  actionButtonText: {
    color: '#050510',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 2,
  },
});
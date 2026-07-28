import { Image } from 'expo-image';
import { useCallback, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import { GRID_SIZE, useGardenStore } from '@/context/garden-store';

const TILE_SIZE = 44;
const MAP_SIZE = GRID_SIZE * TILE_SIZE;
const MIN_SCALE = 0.6;
const MAX_SCALE = 2.2;

const GRASS_TILE = require('@/assets/images/garden/grass.png');
const SOIL_TILLED = require('@/assets/images/garden/soil-tilled.png');
// soil-untilled.png is reserved for a future "till before you plant" mechanic — not used yet.
const FENCE_TILE = require('@/assets/images/garden/fence.png');

type Flower = { id: string; label: string; image: any; cost: number };
const FLOWERS: Flower[] = [
  { id: 'rose', label: 'Rose', image: require('@/assets/images/garden/rose.png'), cost: 15 },
  { id: 'sunflower', label: 'Sunflower', image: require('@/assets/images/garden/sunflower.png'), cost: 30 },
];
const FLOWER_BY_ID: Record<string, Flower> = Object.fromEntries(FLOWERS.map((f) => [f.id, f]));

export default function GardenScreen() {
  const { points, gardenTiles, plantFlower } = useGardenStore();
  const { width: viewportWidth, height: windowHeight } = useWindowDimensions();
  const viewportHeight = windowHeight - 90; // leave room for the points bar above

  const [buildOpen, setBuildOpen] = useState(false);
  const viewportRef = useRef<View>(null);
  const mapOrigin = useRef({ x: 0, y: 0 });

  // Shared pan/zoom state for the map
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);
  const savedScale = useSharedValue(1);

  const clampX = (value: number, currentScale: number) => {
    'worklet';
    const scaledSize = MAP_SIZE * currentScale;
    const minX = Math.min(0, viewportWidth - scaledSize);
    return Math.max(minX, Math.min(0, value));
  };
  const clampY = (value: number, currentScale: number) => {
    'worklet';
    const scaledSize = MAP_SIZE * currentScale;
    const minY = Math.min(0, viewportHeight - scaledSize);
    return Math.max(minY, Math.min(0, value));
  };

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      translateX.value = clampX(savedTranslateX.value + e.translationX, scale.value);
      translateY.value = clampY(savedTranslateY.value + e.translationY, scale.value);
    })
    .onEnd(() => {
      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;
    });

  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      const next = Math.max(MIN_SCALE, Math.min(MAX_SCALE, savedScale.value * e.scale));
      scale.value = next;
      translateX.value = clampX(translateX.value, next);
      translateY.value = clampY(translateY.value, next);
    })
    .onEnd(() => {
      savedScale.value = scale.value;
      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;
    });

  const composedGesture = Gesture.Simultaneous(panGesture, pinchGesture);

  const mapAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  const handlePlant = useCallback(
    (flower: Flower, screenX: number, screenY: number) => {
      const localX = (screenX - mapOrigin.current.x - translateX.value) / scale.value;
      const localY = (screenY - mapOrigin.current.y - translateY.value) / scale.value;
      const col = Math.floor(localX / TILE_SIZE);
      const row = Math.floor(localY / TILE_SIZE);
      if (col < 0 || col >= GRID_SIZE || row < 0 || row >= GRID_SIZE) return;
      plantFlower(row * GRID_SIZE + col, flower.id, flower.cost);
    },
    [plantFlower]
  );

  // Perimeter fence tile positions (top/bottom rows, left/right columns).
  const fencePositions = useMemo(() => {
    const positions: { x: number; y: number; key: string }[] = [];
    for (let col = 0; col < GRID_SIZE; col++) {
      positions.push({ x: col * TILE_SIZE, y: -TILE_SIZE, key: `top-${col}` });
      positions.push({ x: col * TILE_SIZE, y: MAP_SIZE, key: `bottom-${col}` });
    }
    for (let row = -1; row <= GRID_SIZE; row++) {
      positions.push({ x: -TILE_SIZE, y: row * TILE_SIZE, key: `left-${row}` });
      positions.push({ x: MAP_SIZE, y: row * TILE_SIZE, key: `right-${row}` });
    }
    return positions;
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.points}>{points} pts</Text>
      </View>

      <View
        ref={viewportRef}
        style={[styles.viewport, { height: viewportHeight }]}
        onLayout={() => {
          viewportRef.current?.measureInWindow((x, y) => {
            mapOrigin.current = { x, y };
          });
        }}>
        <GestureDetector gesture={composedGesture}>
          <Animated.View style={[styles.map, mapAnimatedStyle]}>
            {gardenTiles.map((tile, i) => {
              const row = Math.floor(i / GRID_SIZE);
              const col = i % GRID_SIZE;
              const flower = tile ? FLOWER_BY_ID[tile] : null;
              return (
                <View key={i} style={styles.tile}>
                  <Image
                    source={flower ? SOIL_TILLED : GRASS_TILE}
                    style={StyleSheet.absoluteFillObject}
                    contentFit="cover"
                  />
                  {flower && (
                    <Image source={flower.image} style={styles.flowerImage} contentFit="contain" />
                  )}
                </View>
              );
            })}

            {fencePositions.map(({ x, y, key }) => (
              <Image
                key={key}
                source={FENCE_TILE}
                style={[styles.fenceTile, { left: x, top: y }]}
                contentFit="cover"
              />
            ))}
          </Animated.View>
        </GestureDetector>
      </View>

      <TouchableOpacity style={styles.buildToggle} onPress={() => setBuildOpen((v) => !v)}>
        <Text style={styles.buildToggleText}>{buildOpen ? '‹' : '›'}</Text>
      </TouchableOpacity>

      {buildOpen && (
        <View style={styles.drawer}>
          <Text style={styles.drawerTitle}>Build</Text>
          {FLOWERS.map((flower) => (
            <DraggableFlower
              key={flower.id}
              flower={flower}
              onDrop={handlePlant}
              disabled={points < flower.cost}
            />
          ))}
        </View>
      )}
    </View>
  );
}

function DraggableFlower({
  flower,
  onDrop,
  disabled,
}: {
  flower: Flower;
  onDrop: (f: Flower, x: number, y: number) => void;
  disabled: boolean;
}) {
  const offsetX = useSharedValue(0);
  const offsetY = useSharedValue(0);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  const handleDropJS = useCallback(
    (x: number, y: number) => {
      onDrop(flower, x, y);
    },
    [onDrop, flower]
  );

  const dragGesture = Gesture.Pan()
    .enabled(!disabled)
    .onStart(() => {
      startX.value = offsetX.value;
      startY.value = offsetY.value;
    })
    .onUpdate((e) => {
      offsetX.value = startX.value + e.translationX;
      offsetY.value = startY.value + e.translationY;
    })
    .onEnd((e) => {
      runOnJS(handleDropJS)(e.absoluteX, e.absoluteY);
      offsetX.value = 0;
      offsetY.value = 0;
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offsetX.value }, { translateY: offsetY.value }],
  }));

  return (
    <GestureDetector gesture={dragGesture}>
      <Animated.View style={[styles.flowerCard, disabled && styles.flowerCardDisabled, animatedStyle]}>
        <Image source={flower.image} style={styles.flowerShopImage} contentFit="contain" />
        <Text style={styles.flowerCost}>{flower.cost} pts</Text>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1f14' },
  topBar: { paddingTop: 60, paddingBottom: 8, alignItems: 'center' },
  points: { fontSize: 18, fontWeight: '600', color: '#ffd54f' },
  viewport: { overflow: 'hidden', backgroundColor: '#0d2818' },
  map: {
    width: MAP_SIZE,
    height: MAP_SIZE,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tile: {
    width: TILE_SIZE,
    height: TILE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flowerImage: {
    width: TILE_SIZE * 0.8,
    height: TILE_SIZE * 0.8,
  },
  fenceTile: {
    position: 'absolute',
    width: TILE_SIZE,
    height: TILE_SIZE,
  },
  buildToggle: {
    position: 'absolute',
    top: 60,
    left: 16,
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#234d31',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#3e5c47',
  },
  buildToggleText: { color: '#e8f5e9', fontSize: 20, fontWeight: '700' },
  drawer: {
    position: 'absolute',
    top: 104,
    left: 16,
    backgroundColor: '#16301f',
    borderRadius: 12,
    padding: 14,
    gap: 10,
    width: 140,
    borderWidth: 1,
    borderColor: '#3e5c47',
  },
  drawerTitle: { color: '#e8f5e9', fontWeight: '700', fontSize: 14, marginBottom: 4 },
  flowerCard: { alignItems: 'center', padding: 10, backgroundColor: '#234d31', borderRadius: 10 },
  flowerCardDisabled: { opacity: 0.4 },
  flowerShopImage: { width: 36, height: 36 },
  flowerCost: { color: '#ffd54f', fontWeight: '600', marginTop: 4, fontSize: 12 },
});
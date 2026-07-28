import { useRef, useState } from 'react';
import { Animated, PanResponder, StyleSheet, Text, View } from 'react-native';

import { GRID_SIZE, useGardenStore } from '@/context/garden-store';

type Flower = { id: string; emoji: string; cost: number };
const FLOWERS: Flower[] = [
  { id: 'rose', emoji: '🌹', cost: 15 },
  { id: 'sunflower', emoji: '🌻', cost: 30 },
];

export default function GardenScreen() {
  const { points, gardenTiles, plantFlower } = useGardenStore();
  const gridRef = useRef<View>(null);
  const gridLayout = useRef({ x: 0, y: 0, width: 0, height: 0 });
  const [cellSize, setCellSize] = useState(0);

  const measureGrid = () => {
    gridRef.current?.measureInWindow((x, y, width, height) => {
      gridLayout.current = { x, y, width, height };
      setCellSize(width / GRID_SIZE);
    });
  };

  const handleDrop = (flower: Flower, absoluteX: number, absoluteY: number) => {
    const { x, y, width, height } = gridLayout.current;
    if (!width || absoluteX < x || absoluteX > x + width || absoluteY < y || absoluteY > y + height) {
      return;
    }
    const col = Math.floor((absoluteX - x) / cellSize);
    const row = Math.floor((absoluteY - y) / cellSize);
    const index = row * GRID_SIZE + col;
    plantFlower(index, flower.emoji, flower.cost);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.points}>{points} pts</Text>

      <View ref={gridRef} onLayout={measureGrid} style={styles.grid}>
        {gardenTiles.map((tile, i) => (
          <View key={i} style={styles.tile}>
            {tile && <Text style={styles.tileEmoji}>{tile}</Text>}
          </View>
        ))}
      </View>

      <View style={styles.shop}>
        {FLOWERS.map((flower) => (
          <DraggableFlower
            key={flower.id}
            flower={flower}
            onDrop={handleDrop}
            disabled={points < flower.cost}
          />
        ))}
      </View>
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
  const pan = useRef(new Animated.ValueXY()).current;
  const disabledRef = useRef(disabled);
  const onDropRef = useRef(onDrop);
  disabledRef.current = disabled;
  onDropRef.current = onDrop;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !disabledRef.current,
      onMoveShouldSetPanResponder: () => !disabledRef.current,
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
      onPanResponderRelease: (_e, gesture) => {
        onDropRef.current(flower, gesture.moveX, gesture.moveY);
        Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
      },
    })
  ).current;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.flowerCard,
        disabled && styles.flowerCardDisabled,
        { transform: pan.getTranslateTransform() },
      ]}>
      <Text style={styles.flowerEmoji}>{flower.emoji}</Text>
      <Text style={styles.flowerCost}>{flower.cost} pts</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1f14', paddingTop: 60 },
  points: { fontSize: 18, fontWeight: '600', color: '#ffd54f', textAlign: 'center', marginBottom: 8 },
  grid: {
    flex: 7,
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: 12,
    backgroundColor: '#1b3a26',
    borderRadius: 8,
  },
  tile: {
    width: `${100 / GRID_SIZE}%`,
    height: `${100 / GRID_SIZE}%`,
    borderWidth: 0.5,
    borderColor: '#264d33',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileEmoji: { fontSize: 14 },
  shop: {
    flex: 3,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    backgroundColor: '#16301f',
    marginHorizontal: 12,
    marginTop: 8,
    marginBottom: 20,
    borderRadius: 8,
  },
  flowerCard: { alignItems: 'center', padding: 12, backgroundColor: '#234d31', borderRadius: 10 },
  flowerCardDisabled: { opacity: 0.4 },
  flowerEmoji: { fontSize: 36 },
  flowerCost: { color: '#ffd54f', fontWeight: '600', marginTop: 4 },
});
import 'dart:math';
import 'package:flame/events.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'dart:async' as dart_async;
import 'package:flame/flame.dart'; 
import 'package:flame/collisions.dart';
import 'package:flame/components.dart';
import 'package:flutter/animation.dart';
import 'package:flame/components.dart';
import 'package:flame/events.dart';
import 'package:flame/experimental.dart';
import 'package:flame/game.dart';
import 'package:flutter/material.dart';

import 'components/player.dart';
import '../garden_game/garden.dart';
import '../../managers/segment_manager.dart';
import 'components/grass.dart';
import 'components/flowerBlock.dart';

class GardenWorld extends World with HasGameReference<GardenGame> {

  void initializeGame() {

    final segmentsToLoad = (1280 / 640).ceil();
    segmentsToLoad.clamp(0, segments.length);

    for (var i = 0; i <= segmentsToLoad; i++)
    {
      loadGameSegments(i, (640 * i).toDouble());
    }

  }


void loadGameSegments(int segmentIndex, double xPositionOffset) {
  // Map of factories for each block type
  final blockFactory = <Type, Component Function(Vector2, double)>{
    GrassBlock: (pos, offset) => GrassBlock(gridPosition: pos, xOffset: offset),
    FlowerBlock: (pos, offset) => FlowerBlock(gridPosition: pos, xOffset: offset),
  };

  for (final block in segments[segmentIndex]) {
    final create = blockFactory[block.blockType];
    if (create != null) {
      add(create(block.gridPosition, xPositionOffset));
    } else {
      debugPrint("⚠️ Unknown block type: ${block.blockType}");
    }
  }
}

}









/*
class GardenWorld extends World with TapCallbacks, HasGameReference {
  GardenWorld({
    Random? random,
  }) : _random = random ?? Random();

  late final Player player; 

*/




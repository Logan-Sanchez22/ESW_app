import 'dart:math';
import 'package:flame/events.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter/animation.dart';
import 'dart:async' as dart_async;

import 'package:flame/flame.dart'; 
import 'package:flame/collisions.dart';
import 'package:flame/components.dart';
import 'package:flame/events.dart';
import 'package:flame/experimental.dart';
import 'package:flame/game.dart';
import 'package:flutter/material.dart';
import 'package:flame/geometry.dart';
import 'package:flame/extensions.dart';
import 'package:flame/input.dart';
import 'package:flame/parallax.dart';

import '../garden.dart';

class GrassBlock extends SpriteComponent with HasGameReference<GardenGame>{

  final Vector2 gridPosition;
  final Vector2 velocity = Vector2.zero();
  double xOffset;

  GrassBlock({
    required this.gridPosition,
    required this.xOffset,
  }) : super(size: Vector2.all(64), anchor: Anchor.center);

  @override
  void onLoad() async {
     
      final grassImage = await game.loadSprite('Grass.png');  
      sprite = grassImage; 

      position = Vector2(
        (gridPosition.x * size.x) + xOffset,
        game.size.y - size.y / 2 - (gridPosition.y * size.y),
      );

      debugPrint("🌱 Grass placed at $position");
      
      add(RectangleHitbox(collisionType: CollisionType.passive));
  }

  @override
  void update(double dt) {
    velocity.x = game.objectSpeed;
    position += velocity * dt;
    if (position.x < -size.x) removeFromParent();
    super.update(dt);
  }

}
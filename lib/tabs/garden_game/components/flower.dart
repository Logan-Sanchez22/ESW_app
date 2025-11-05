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

class Flower extends SpriteAnimationComponent with HasGameReference <GardenGame> {

  final FlowerType flowerType;

  Flower.red({super.position}) :
      _srcSize = Vector2(225,343),
      flowerType = FlowerType.red,
      super(size: Vector2.all(flowerSize), anchor: Anchor.center); 

  Flower.blue({super.position}) :
      _srcSize = Vector2(258,400),
      flowerType = FlowerType.blue,
      super(size: Vector2.all(flowerSize), anchor: Anchor.center); 

    Flower.purple({super.position}) :
      _srcSize = Vector2(275,411),
      flowerType = FlowerType.purple,
      super(size: Vector2.all(flowerSize), anchor: Anchor.center); 

  static const flowerSize = 50.0;

  factory Flower.random({
    Vector2? position,
    Random? random,
    bool canSpawnTall = true,
  })  {
    final values = canSpawnTall
        ? const [FlowerType.blue, FlowerType.red, FlowerType.purple]
        : const [FlowerType.blue, FlowerType.red, FlowerType.purple];
    final flowerType = values.random(random);
    return switch (flowerType) {
      FlowerType.red => Flower.red(position: position),
      FlowerType.blue => Flower.blue(position: position),
      FlowerType.purple => Flower.purple(position: position),
    };

  }

  final Vector2 _srcSize;

  @override
  Future<void> onLoad() async {
    await super.onLoad();

    final spritePath = switch (flowerType) {
      FlowerType.red => 'Red_Flower.png',
      FlowerType.blue => 'Blue_Flower.png',
      FlowerType.purple => 'Purple_Flower.png'
    };

    animation = await game.loadSpriteAnimation(
      spritePath,
      SpriteAnimationData.sequenced(
        amount: 4,
        stepTime: .2,
        textureSize: _srcSize,
      )
    );

    add(RectangleHitbox());

  }


}

enum FlowerType {red,blue,purple}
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
import 'package:flame/components.dart';
import 'package:flame/geometry.dart';
import 'package:flame/extensions.dart';
import 'package:flame/input.dart';
import 'package:flame/parallax.dart';

import '../garden.dart';

class Player extends SpriteAnimationComponent with KeyboardHandler, HasGameReference <GardenGame> {
  int horizontalDir = 0;
  final double moveSpeed = 100.0;
  int vertDir = 0;

  late SpriteAnimation idle;
  late SpriteAnimation walk; 
  
  Player({super.position}) :
    super(size: Vector2(100, 150), anchor: Anchor.center) {
      priority = 1; // this puts the player sprite in front of the background
    }

  @override
  Future<void> onLoad() async {
    await super.onLoad();

    walk = await game.loadSpriteAnimation(
      'Player.png',
      SpriteAnimationData.sequenced(
        amount: 4,
        stepTime: .3,
        textureSize: Vector2.all(128),
      ),
    );

    idle = await game.loadSpriteAnimation(
      'play.png',
      SpriteAnimationData.sequenced(
        amount: 4,
        stepTime: .6,
        textureSize: Vector2.all(128),
      ),
    );

    animation = idle;

    position = game.size / 2;

  }

  @override
  bool onKeyEvent(KeyEvent event, Set<LogicalKeyboardKey> keysPressed){
    horizontalDir = 0;
    vertDir = 0;

    if(keysPressed.contains(LogicalKeyboardKey.arrowLeft))
    {
      horizontalDir -= 1;
    }
    else if (keysPressed.contains(LogicalKeyboardKey.arrowRight))
    {
      horizontalDir += 1;
    }

    if(keysPressed.contains(LogicalKeyboardKey.arrowUp))
    {
      vertDir -= 1;
    }
    else if (keysPressed.contains(LogicalKeyboardKey.arrowDown))
    {
      vertDir += 1;
    }

    walking();

    return true;

  }

  @override
  void update(double dt) {
    super.update(dt);

    position.x += horizontalDir*moveSpeed*dt;
    position.y += vertDir*moveSpeed*dt;
    
    if (horizontalDir < 0 && scale.x < 0) {
      flipHorizontally();
    } 
    else if (horizontalDir > 0 && scale.x > 0) {
      flipHorizontally();
    }

  }

  void walking(){
    animation = walk;
    Future.delayed(const Duration(milliseconds: 1200), () {
      animation = idle;
    });
    return;
  }

}



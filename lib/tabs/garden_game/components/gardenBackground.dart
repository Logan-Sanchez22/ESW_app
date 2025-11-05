import 'package:flame/components.dart';
import 'package:flutter/material.dart';

class TiledGrassBackground extends Component with HasGameRef {
  late Sprite _grass;
  static const double _tileSize = 64; // fixed tile size in world units (px)

  @override
  Future<void> onLoad() async {
    final img = await gameRef.images.load('Grass.png');
    _grass = Sprite(img);
    priority = -10; // draw behind everything
  }

  @override
  void render(Canvas canvas) {
    final screenW = gameRef.size.x;
    final screenH = gameRef.size.y;

    // number of tiles to cover current screen
    final cols = (screenW / _tileSize).ceil() + 2;
    final rows = (screenH / _tileSize).ceil() + 2;

    // draw tiles starting slightly offscreen to ensure full coverage
    for (int y = -1; y < rows; y++) {
      for (int x = -1; x < cols; x++) {
        _grass.renderRect(
          canvas,
          Rect.fromLTWH(
            x * _tileSize,
            y * _tileSize,
            _tileSize,
            _tileSize,
          ),
        );
      }
    }
  }

  // no need to recalc tile size on resize, so onGameResize() can stay empty
  @override
  void onGameResize(Vector2 s) {
    super.onGameResize(s);
    // no scale changes — the render() loop will naturally draw more/fewer tiles
  }
}

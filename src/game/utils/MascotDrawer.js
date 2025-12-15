// Utility for drawing the Android Mascot
// Ensures consistency between Player and GhostTrail

// Since we are not using modules, attach to window
window.drawAndroidMascot = function(graphics, size, color, options = {}) {
  const {
    headRotation = 0,
    bodyRotation = 0,
    leftArmRotation = 0,
    rightArmRotation = 0,
    leftLegRotation = 0,
    rightLegRotation = 0,
    isGrounded = true,
    animationTimer = 0
  } = options;

  // Proportions based on standard Android robot (approximate)
  // Total height roughly size
  const u = size / 10; // Unit size

  // Dimensions
  const bodyWidth = 8 * u;
  const bodyHeight = 7 * u;
  const headRadius = bodyWidth / 2; // 4u
  const limbWidth = 2 * u;
  const limbHeight = 4.5 * u; // Slightly longer for legs/arms
  const gap = 0.5 * u; // Gap between head and body
  const eyeRadius = 0.4 * u;
  const antennaLength = 2.5 * u;

  // Colors
  const androidGreen = color || 0x3DDC84;
  const eyeColor = 0xFFFFFF;

  // Anchor point: We want (0,0) to be the center of the body's mass roughly,
  // or consistent with how the Player entity positions itself.
  // Player is positioned at (x, y).
  // Let's assume (0,0) is the center of the body horizontally, and vertical center.

  // -- BODY --
  // Drawn from top-left of body rect relative to center
  const bodyX = -bodyWidth / 2;
  const bodyY = -bodyHeight / 2; // Centered vertically

  graphics.beginFill(androidGreen);
  // Bottom corners rounded
  graphics.drawRoundedRect(bodyX, bodyY, bodyWidth, bodyHeight, u);
  graphics.endFill();

  // -- HEAD --
  const headY = bodyY - gap; // Bottom of head
  // Draw semicircle
  graphics.beginFill(androidGreen);
  graphics.arc(0, headY, headRadius, Math.PI, 0); // Top half
  graphics.lineTo(-headRadius, headY);
  graphics.endFill();

  // -- EYES --
  const eyeY = headY - headRadius * 0.6;
  const eyeX = headRadius * 0.45;

  graphics.beginFill(eyeColor);
  graphics.drawCircle(-eyeX, eyeY, eyeRadius);
  graphics.drawCircle(eyeX, eyeY, eyeRadius);
  graphics.endFill();

  // -- ANTENNAS --
  const antBaseY = headY - headRadius * 0.85; // Near top of head
  const antBaseX = headRadius * 0.4;
  const antAngle = 30 * (Math.PI / 180); // 30 degrees from vertical

  graphics.lineStyle(0.6 * u, androidGreen, 1);
  // Left antenna
  graphics.moveTo(-antBaseX, antBaseY);
  graphics.lineTo(
    -antBaseX - Math.sin(antAngle) * antennaLength,
    antBaseY - Math.cos(antAngle) * antennaLength
  );
  // Right antenna
  graphics.moveTo(antBaseX, antBaseY);
  graphics.lineTo(
    antBaseX + Math.sin(antAngle) * antennaLength,
    antBaseY - Math.cos(antAngle) * antennaLength
  );
  graphics.lineStyle(0); // Reset line style

  // -- ARMS --
  const armXOffset = bodyWidth / 2 + limbWidth / 2 + 0.2 * u; // Slight gap from body
  const armY = bodyY + u; // Slightly down from shoulders

  // Left Arm
  graphics.beginFill(androidGreen);
  graphics.drawRoundedRect(-armXOffset - limbWidth/2, armY, limbWidth, limbHeight, limbWidth/2);

  // Right Arm
  graphics.drawRoundedRect(armXOffset - limbWidth/2, armY, limbWidth, limbHeight, limbWidth/2);
  graphics.endFill();

  // -- LEGS --
  const legXOffset = bodyWidth / 4; // Centered in each half
  const legY = bodyY + bodyHeight + gap; // Below body

  // Left Leg
  graphics.beginFill(androidGreen);
  graphics.drawRoundedRect(-legXOffset - limbWidth/2, legY, limbWidth, limbHeight, limbWidth/2);

  // Right Leg
  graphics.drawRoundedRect(legXOffset - limbWidth/2, legY, limbWidth, limbHeight, limbWidth/2);
  graphics.endFill();

  // Return the bounds or offsets if needed for skateboard positioning
  return {
    feetY: legY + limbHeight
  };
}

import { MathUtils, Spherical } from 'three';

// 绕目标点沿最短转角移动，避免从左视切换到右视时直穿房间。
export function cameraTransition(position, target, to, start) {
  const from = new Spherical().setFromVector3(position.clone().sub(target));
  const end = new Spherical().setFromVector3(to.p.clone().sub(to.t));
  const angle = end.theta - from.theta;
  end.theta = from.theta + Math.atan2(Math.sin(angle), Math.cos(angle));
  return { from, end, fromTarget: target.clone(), to, start };
}

export function advanceCamera(transition, position, target, now) {
  const { from, end, fromTarget, to, start } = transition;
  const t = Math.min(1, (now - start) / 700);
  const k = 1 - (1 - t) ** 3;
  target.lerpVectors(fromTarget, to.t, k);
  position.setFromSphericalCoords(
    MathUtils.lerp(from.radius, end.radius, k),
    MathUtils.lerp(from.phi, end.phi, k),
    MathUtils.lerp(from.theta, end.theta, k),
  ).add(target);
  return t < 1;
}

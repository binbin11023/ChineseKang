// 同一帧收到的输入共用一次渲染；draw 仅在还有动画或阻尼时要求下一帧。
export function createFrameLoop(draw, schedule = requestAnimationFrame) {
  let pending = false, visible = true;

  function request() {
    if (pending || !visible) return;
    pending = true;
    schedule(frame);
  }

  function frame() {
    // 渲染中的 OrbitControls.change 也会请求重绘，沿用当前帧即可。
    let again;
    try {
      again = visible && draw();
    } finally {
      pending = false;
    }
    if (again) request();
  }

  function setVisible(next) {
    if (visible === next) return;
    visible = next;
    if (visible) request();
  }

  return { request, setVisible };
}

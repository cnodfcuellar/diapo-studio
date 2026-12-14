/* ============================================================
   Engine: Camera — Diapo Studio
   Motor de animación de cámara con tween cubic ease-in-out.
   ============================================================ */
export class Camera {
  constructor(scene3d) {
    this.scene3d = scene3d;
    this.camera = scene3d.camera;
    this.controls = scene3d.controls;
    this._rafId = null;
    this._startTime = 0;
    this._duration = 0;
    this._fromPos = null;
    this._toPos = null;
    this._fromTarget = null;
    this._toTarget = null;
    this._onComplete = null;
    this._wasControlsEnabled = true;
  }

  get isFlying() { return this._rafId !== null; }

  _ease(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  flyTo(target, durationMs = 1200, opts = {}) {
    if (!target || !target.position || !target.lookAt) throw new Error('flyTo requiere { position, lookAt }');
    this.cancelFly();
    this._fromPos = this.camera.position.clone();
    this._toPos = this._toVec(target.position);
    this._fromTarget = this.controls.target.clone();
    this._toTarget = this._toVec(target.lookAt);
    this._duration = Math.max(50, durationMs);
    this._startTime = performance.now();
    this._onComplete = typeof opts.onComplete === 'function' ? opts.onComplete : null;
    this._wasControlsEnabled = this.controls.enabled;
    this.controls.enabled = false;
    this._tick = this._tick.bind(this);
    this._rafId = requestAnimationFrame(this._tick);
  }

  _tick() {
    const now = performance.now();
    const t = Math.min(1, (now - this._startTime) / this._duration);
    const e = this._ease(t);
    this.camera.position.lerpVectors(this._fromPos, this._toPos, e);
    this.controls.target.lerpVectors(this._fromTarget, this._toTarget, e);
    this.camera.lookAt(this.controls.target);
    if (typeof this.scene3d._onCameraChange === 'function') this.scene3d._onCameraChange(this.camera, this.controls.target);
    if (t < 1) { this._rafId = requestAnimationFrame(this._tick); }
    else {
      this._rafId = null;
      this.controls.enabled = this._wasControlsEnabled;
      this.controls.update();
      const cb = this._onComplete; this._onComplete = null;
      if (cb) cb();
    }
  }

  cancelFly() {
    if (this._rafId !== null) { cancelAnimationFrame(this._rafId); this._rafId = null; }
    this.controls.enabled = this._wasControlsEnabled;
    this.controls.update();
    this._onComplete = null;
  }

  onComplete(cb) { this._onComplete = typeof cb === 'function' ? cb : null; }

  getState() {
    const p = this.camera.position, t = this.controls.target;
    return { position: { x: p.x, y: p.y, z: p.z }, lookAt: { x: t.x, y: t.y, z: t.z } };
  }

  setState(state) {
    if (!state) return;
    if (state.position) this.camera.position.set(state.position.x, state.position.y, state.position.z);
    if (state.lookAt) this.controls.target.set(state.lookAt.x, state.lookAt.y, state.lookAt.z);
    this.controls.update();
    if (typeof this.scene3d._onCameraChange === 'function') this.scene3d._onCameraChange(this.camera, this.controls.target);
  }

  _toVec(v) {
    if (v.isVector3) return v.clone();
    return new (this.camera.position.constructor)(v.x || 0, v.y || 0, v.z || 0);
  }
}

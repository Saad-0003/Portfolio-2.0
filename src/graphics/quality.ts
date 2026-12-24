export class Quality {
  private slow = 0
  private cooldown = 0
  private tier = 0

  sample(dt: number) {
    if (dt > 0.25 || dt <= 0) return
    if (this.cooldown > 0) {
      this.cooldown -= dt
      return
    }
    this.slow = Math.max(0, this.slow + (dt > 1 / 32 ? dt : -dt * 2))
    if (this.slow < 1.8 || this.tier === 2) return
    this.slow = 0
    this.cooldown = 4
    return ++this.tier
  }
}

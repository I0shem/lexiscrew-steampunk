/**
 * Unified Haptics layer: uses Capacitor Haptics plugin on Android if available,
 * falling back cleanly to navigator.vibrate on Web/PWA.
 */
class HapticsEngine {
  public enabled = true;

  private vibrate(pattern: number | number[]): void {
    if (!this.enabled) return;
    try {
      const cap = (window as unknown as { Capacitor?: { Plugins?: { Haptics?: { impact?: (opts: { style: string }) => void } } } }).Capacitor;
      if (cap?.Plugins?.Haptics?.impact) {
        const style = Array.isArray(pattern) ? 'HEAVY' : pattern >= 25 ? 'MEDIUM' : 'LIGHT';
        cap.Plugins.Haptics.impact({ style });
        return;
      }
      navigator.vibrate?.(pattern);
    } catch {
      // Safely ignore in restricted webviews
    }
  }

  public light(): void { this.vibrate(12); }
  public medium(): void { this.vibrate(22); }
  public blocked(): void { this.vibrate([18, 28, 18]); }
  public victory(): void { this.vibrate([22, 30, 42]); }
}

export const haptics = new HapticsEngine();

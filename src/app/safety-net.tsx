// If a drawing error gets this far, the visitor sees the startup screen's
// message and its Reload button instead of a blank page (site audit,
// 2026-12-26). The error itself goes to the console.
import React from 'react';
import { Button } from '@/components/ui/button';

export class SafetyNet extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  componentDidCatch(error: unknown) { console.error('[mcu] the page stopped:', error); }

  render() {
    if (!this.state.failed) return this.props.children;
    const { tr } = window.MCU_I18N;
    return (
      <div role="alert" className="safety-net flex min-h-dvh flex-col items-center justify-center gap-4 bg-background p-6 text-center">
        <p className="m-0 max-w-80 text-body text-muted-foreground">{tr('boot.failed')}</p>
        <Button variant="outline" size="lg" onClick={() => window.location.reload()}>{tr('boot.reload')}</Button>
      </div>
    );
  }
}

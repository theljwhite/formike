"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { SceneFallback } from "./SceneFallback";

interface SceneErrorBoundaryProps {
  children: ReactNode;
}

interface SceneErrorBoundaryState {
  hasError: boolean;
}

/**
 * Isolates unexpected WebGL or Three.js runtime errors to the 3D layer
 * so the rest of the application and HTML overlay remain functional.
 */
export class SceneErrorBoundary extends Component<
  SceneErrorBoundaryProps,
  SceneErrorBoundaryState
> {
  state: SceneErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("3D scene rendering error:", error, info.componentStack);
  }

  private handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return <SceneFallback onRetry={this.handleRetry} />;
    }
    return this.props.children;
  }
}

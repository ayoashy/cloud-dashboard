import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
  name?: string
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error) {
    console.error(`[ErrorBoundary:${this.props.name ?? 'widget'}]`, error)
  }

  reset = () => this.setState({ hasError: false, error: null })

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="flex flex-col items-center justify-center h-full min-h-[80px] text-center gap-2 p-4">
            <p className="text-xs text-critical">Widget error</p>
            <p className="text-xs text-gray-500 font-mono truncate max-w-full">
              {this.state.error?.message}
            </p>
            <button
              onClick={this.reset}
              className="text-xs text-gray-400 hover:text-gray-200 transition-colors underline"
            >
              Retry
            </button>
          </div>
        )
      )
    }
    return this.props.children
  }
}

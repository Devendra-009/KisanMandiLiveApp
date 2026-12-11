import { useCopy } from '../i18n/copy';
import React from 'react';
import { Text, View } from 'react-native';
import { Button } from './UI';
import { useScreenTheme } from './Screen';
interface State { hasError: boolean; }
export class AppErrorBoundary extends React.Component<React.PropsWithChildren, State> {
  state: State = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error: Error) { console.error('KisanMandi Live UI error:', error); }
  render() {
    if (this.state.hasError) return <ErrorFallback onReset={() => this.setState({ hasError: false })}/>;
    return this.props.children;
  }
}

function ErrorFallback({ onReset }: { onReset: () => void }) {
  const { copy } = useCopy();
  const { COLORS } = useScreenTheme();
  return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: COLORS.bg }}><Text style={{ fontSize: 22, fontWeight: '900', color: COLORS.text }}>{copy("Something went wrong")}</Text><Text style={{ color: COLORS.muted, textAlign: 'center', marginVertical: 12 }}>{copy("The screen encountered an unexpected error. Restart this screen to continue.")}</Text><Button title={copy("Reload app")} onPress={onReset}/></View>;
}

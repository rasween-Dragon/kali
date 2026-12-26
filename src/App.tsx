import { useState } from 'react';
import { Desktop } from './components/Desktop';
import { LoginScreen } from './components/LoginScreen';

export default function App() {
  const [authenticated, setAuthenticated] = useState(false);

  if (!authenticated) {
    return <LoginScreen onLogin={() => setAuthenticated(true)} />;
  }

  return <Desktop onLock={() => setAuthenticated(false)} />;
}

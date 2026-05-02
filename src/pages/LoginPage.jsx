import { Navigate } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import LoginForm from '../components/LoginForm';

export default function LoginPage() {
  const { isAuthenticated, loading, error, login, register, clearError } = useAuthContext();

  if (isAuthenticated) return <Navigate to="/" replace />;

  return (
    <LoginForm
      onLogin={login}
      onRegister={register}
      loading={loading}
      error={error}
      onClearError={clearError}
    />
  );
}
